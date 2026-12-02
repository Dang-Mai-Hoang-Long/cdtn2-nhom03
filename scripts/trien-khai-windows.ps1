# Triển khai dự án lên VPS Windows Server (2019/2022/2025) chỉ bằng một lần chạy: gọi qua trien-khai-windows.bat ở thư mục gốc.
#
# Script làm:
#   1. Cài Chocolatey, rồi Node.js LTS, PostgreSQL 16, Git, NSSM, Caddy (đã có thì bỏ qua).
#   2. Khóa PostgreSQL chỉ nghe localhost; tạo user nhom03 và CSDL suachua_prod với mật khẩu ngẫu nhiên.
#   3. Tạo .env production (JWT_SECRET ngẫu nhiên), cài thư viện, build giao diện, chạy migration.
#   4. Tạo quản trị viên đầu tiên; tùy chọn nạp dữ liệu demo và ĐỔI mật khẩu demo công khai.
#   5. Chạy backend và Caddy thành dịch vụ Windows (tự khởi động lại); Caddy tự xin chứng chỉ HTTPS cho tên miền.
#   6. Tường lửa: mở 80, 443; chặn 3000, 5173, 5432 từ bên ngoài.
#   7. Sao lưu CSDL hằng ngày lúc 2 giờ sáng, giữ 14 ngày.
#
# Chạy lại (sau git pull) để cập nhật: không hỏi lại gì, chỉ cài thư viện, build, migrate và khởi động lại dịch vụ.
# Thông tin cấu hình và mật khẩu siêu người dùng PostgreSQL lưu ở C:\ProgramData\suachua (chỉ Administrators và SYSTEM đọc được).
#
# Yêu cầu trước khi chạy: tên miền đã trỏ bản ghi A về IP của VPS (để Caddy xin được chứng chỉ HTTPS), VPS có Internet.

$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$GOC_DU_AN = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$THU_MUC_TRANG_THAI = 'C:\ProgramData\suachua'
$TEP_CAU_HINH = Join-Path $THU_MUC_TRANG_THAI 'cau-hinh.json'
$TEP_MAT_KHAU_POSTGRES = Join-Path $THU_MUC_TRANG_THAI 'postgres-superuser.txt'
$THU_MUC_NHAT_KY = Join-Path $THU_MUC_TRANG_THAI 'logs'
$THU_MUC_CADDY = Join-Path $THU_MUC_TRANG_THAI 'caddy'
$THU_MUC_SAO_LUU = 'C:\backup\suachua'
$TEN_CSDL = 'suachua_prod'
$USER_CSDL = 'nhom03'
$DICH_VU_API = 'suachua-api'
$DICH_VU_CADDY = 'suachua-caddy'
$DICH_VU_POSTGRES = 'postgresql-x64-16'
$THU_MUC_POSTGRES = 'C:\Program Files\PostgreSQL\16'
$CONG_API = 3000

function Viet-Buoc($thongDiep) { Write-Host "`n==> $thongDiep" -ForegroundColor Cyan }
function Viet-Canh-Bao($thongDiep) { Write-Host "CẢNH BÁO: $thongDiep" -ForegroundColor Yellow }

# Chạy chương trình ngoài và dừng ngay nếu nó trả mã lỗi (PowerShell 5.1 không tự dừng với lệnh ngoài).
function Chay-Lenh([string]$moTa, [scriptblock]$lenh) {
  & $lenh
  if ($LASTEXITCODE -ne 0) { throw "$moTa thất bại (mã thoát $LASTEXITCODE)" }
}

function Tao-Chuoi-Ngau-Nhien([int]$doDai) {
  $kyTu = [char[]]'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'
  $bytes = New-Object byte[] $doDai
  [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
  -join ($bytes | ForEach-Object { $kyTu[$_ % $kyTu.Length] })
}

function Doc-Mat-Khau-An([string]$cauHoi, [int]$doDaiToiThieu) {
  while ($true) {
    $lan1 = Read-Host $cauHoi -AsSecureString
    $lan2 = Read-Host 'Nhập lại để xác nhận' -AsSecureString
    $a = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($lan1))
    $b = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($lan2))
    if ($a -ne $b) { Viet-Canh-Bao 'Hai lần nhập không khớp.'; continue }
    if ($a.Length -lt $doDaiToiThieu) { Viet-Canh-Bao "Mật khẩu cần ít nhất $doDaiToiThieu ký tự."; continue }
    return $a
  }
}

function Doc-Theo-Mau([string]$cauHoi, [string]$mau, [string]$loiSai) {
  while ($true) {
    $giaTri = (Read-Host $cauHoi).Trim()
    if ($giaTri -match $mau) { return $giaTri }
    Viet-Canh-Bao $loiSai
  }
}

# Chỉ Administrators và SYSTEM đọc được thư mục chứa mật khẩu.
function Khoa-Quyen-Thu-Muc([string]$duongDan) {
  New-Item -ItemType Directory -Force -Path $duongDan | Out-Null
  Chay-Lenh 'Đặt quyền thư mục' { icacls $duongDan /inheritance:r /grant:r '*S-1-5-32-544:(OI)(CI)F' '*S-1-5-18:(OI)(CI)F' | Out-Null }
}

function Lam-Moi-Path {
  $may = [Environment]::GetEnvironmentVariable('Path', 'Machine')
  $nguoiDung = [Environment]::GetEnvironmentVariable('Path', 'User')
  $env:Path = "$may;$nguoiDung;$THU_MUC_POSTGRES\bin"
  # Vừa cài Chocolatey thì phiên hiện tại chưa có biến này (Tim-Caddy cần nó).
  $choco = [Environment]::GetEnvironmentVariable('ChocolateyInstall', 'Machine')
  if ($choco) { $env:ChocolateyInstall = $choco }
}

function Hoi-Cau-Hinh-Lan-Dau {
  Write-Host 'Lần chạy đầu: cần vài thông tin (chỉ hỏi một lần).' -ForegroundColor Green
  $tenMien = Doc-Theo-Mau 'Tên miền (ví dụ suachua.example.vn, KHÔNG có https://)' '^(?=.{4,253}$)([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$' 'Tên miền không hợp lệ.'
  $emailAdmin = Doc-Theo-Mau 'Email quản trị viên đầu tiên (cũng dùng để Let''s Encrypt báo hạn chứng chỉ)' '^[^\s@]+@[^\s@]+\.[^\s@]+$' 'Email không hợp lệ.'
  $tenAdmin = Doc-Theo-Mau 'Họ tên quản trị viên' '^.{2,100}$' 'Họ tên từ 2 đến 100 ký tự.'
  $sdtAdmin = Doc-Theo-Mau 'Số điện thoại quản trị viên' '^\+?[0-9]{9,15}$' 'Số điện thoại 9 đến 15 chữ số.'
  $matKhauAdmin = Doc-Mat-Khau-An 'Mật khẩu quản trị viên (ít nhất 10 ký tự, nhập ẩn)' 10
  $napDemo = (Read-Host 'Nạp dữ liệu demo (1050 tin, 247 tài khoản) để người khác dùng thử? (c/k, mặc định k)').Trim().ToLower() -eq 'c'
  $matKhauDemo = $null
  if ($napDemo) { $matKhauDemo = Doc-Mat-Khau-An 'Mật khẩu MỚI cho mọi tài khoản demo (thay Demo@123 công khai, ít nhất 10 ký tự)' 10 }
  return @{ tenMien = $tenMien; emailAdmin = $emailAdmin; tenAdmin = $tenAdmin; sdtAdmin = $sdtAdmin; matKhauAdmin = $matKhauAdmin; napDemo = $napDemo; matKhauDemo = $matKhauDemo }
}

function Cai-Chocolatey {
  if (Get-Command choco -ErrorAction SilentlyContinue) { return }
  Viet-Buoc 'Cài Chocolatey (trình cài phần mềm cho Windows)'
  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor 3072
  Invoke-Expression ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
  Lam-Moi-Path
}

function Cai-Phan-Mem {
  Viet-Buoc 'Cài Node.js LTS, Git, NSSM, Caddy (đã có thì bỏ qua)'
  foreach ($goi in 'nodejs-lts', 'git', 'nssm', 'caddy') {
    Chay-Lenh "Cài $goi" { choco install $goi -y --no-progress --limit-output }
  }
  if (-not (Get-Service $DICH_VU_POSTGRES -ErrorAction SilentlyContinue)) {
    Viet-Buoc 'Cài PostgreSQL 16'
    $matKhauPostgres = Tao-Chuoi-Ngau-Nhien 32
    Set-Content -Path $TEP_MAT_KHAU_POSTGRES -Value $matKhauPostgres -NoNewline -Encoding ASCII
    Chay-Lenh 'Cài PostgreSQL 16' { choco install postgresql16 -y --no-progress --limit-output --params "/Password:$matKhauPostgres /Port:5432" }
  }
  Lam-Moi-Path
}

function Lay-Mat-Khau-Postgres {
  if (Test-Path $TEP_MAT_KHAU_POSTGRES) { return (Get-Content $TEP_MAT_KHAU_POSTGRES -Raw).Trim() }
  Viet-Canh-Bao 'PostgreSQL 16 đã được cài trước đó, script không biết mật khẩu của user postgres.'
  $matKhau = Doc-Mat-Khau-An 'Mật khẩu user postgres của PostgreSQL đã cài' 1
  Set-Content -Path $TEP_MAT_KHAU_POSTGRES -Value $matKhau -NoNewline -Encoding ASCII
  return $matKhau
}

function Chay-Psql([string]$matKhauPostgres, [string]$cauLenh) {
  $env:PGPASSWORD = $matKhauPostgres
  try {
    $ketQua = & "$THU_MUC_POSTGRES\bin\psql.exe" -U postgres -h localhost -p 5432 -d postgres -v ON_ERROR_STOP=1 -tAc $cauLenh
    if ($LASTEXITCODE -ne 0) { throw "psql thất bại: $($cauLenh -replace "PASSWORD '[^']*'", "PASSWORD '***'")" }
    return $ketQua
  } finally { Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue }
}

# PostgreSQL chỉ nghe trên máy này: không ai từ Internet kết nối thẳng vào CSDL.
function Khoa-Postgres-Localhost {
  $tepConf = Join-Path $THU_MUC_POSTGRES 'data\postgresql.conf'
  $noiDung = Get-Content $tepConf -Raw
  $moi = [regex]::Replace($noiDung, "(?m)^[ \t]*#?[ \t]*listen_addresses[ \t]*=[^\r\n]*", "listen_addresses = 'localhost'")
  if ($moi -ne $noiDung) {
    Set-Content -Path $tepConf -Value $moi -Encoding ASCII -NoNewline
    Restart-Service $DICH_VU_POSTGRES
    Start-Sleep -Seconds 3
  }
}

function Chuan-Bi-Csdl([string]$matKhauCsdl) {
  Viet-Buoc "Chuẩn bị CSDL $TEN_CSDL (chỉ nghe localhost)"
  Khoa-Postgres-Localhost
  $matKhauPostgres = Lay-Mat-Khau-Postgres
  $coUser = Chay-Psql $matKhauPostgres "SELECT 1 FROM pg_roles WHERE rolname = '$USER_CSDL'"
  $lenhUser = if ($coUser -eq '1') { 'ALTER' } else { 'CREATE' }
  Chay-Psql $matKhauPostgres "$lenhUser ROLE $USER_CSDL WITH LOGIN PASSWORD '$matKhauCsdl'" | Out-Null
  $coCsdl = Chay-Psql $matKhauPostgres "SELECT 1 FROM pg_database WHERE datname = '$TEN_CSDL'"
  if ($coCsdl -ne '1') { Chay-Psql $matKhauPostgres "CREATE DATABASE $TEN_CSDL OWNER $USER_CSDL ENCODING 'UTF8' TEMPLATE template0" | Out-Null }
}

# Giữ .env production cũ khi chạy lại (để không đổi JWT_SECRET và mật khẩu CSDL). .env phát triển thì sao lưu rồi tạo mới.
function Doc-Hoac-Tao-Env([string]$tenMien) {
  $tepEnv = Join-Path $GOC_DU_AN '.env'
  if ((Test-Path $tepEnv) -and ((Get-Content $tepEnv -Raw) -match '(?m)^NODE_ENV=production')) {
    $matKhauCu = [regex]::Match((Get-Content $tepEnv -Raw), '(?m)^DATABASE_URL=postgres://[^:]+:([^@]+)@').Groups[1].Value
    return $matKhauCu
  }
  if (Test-Path $tepEnv) { Move-Item $tepEnv "$tepEnv.phat-trien.bak" -Force; Viet-Canh-Bao '.env cũ (bản phát triển) đã đổi tên thành .env.phat-trien.bak' }
  $matKhauCsdl = Tao-Chuoi-Ngau-Nhien 32
  $noiDung = @(
    '# Tao boi scripts/trien-khai-windows.ps1. KHONG commit file nay, KHONG gui cho ai.',
    'NODE_ENV=production',
    "PORT=$CONG_API",
    "DATABASE_URL=postgres://${USER_CSDL}:$matKhauCsdl@localhost:5432/$TEN_CSDL",
    "JWT_SECRET=$(Tao-Chuoi-Ngau-Nhien 64)",
    'JWT_EXPIRES_IN=1d',
    "CLIENT_URL=https://$tenMien"
  ) -join "`r`n"
  [IO.File]::WriteAllText($tepEnv, $noiDung + "`r`n", (New-Object System.Text.UTF8Encoding $false))
  return $matKhauCsdl
}

function Dung-Dich-Vu-Neu-Co([string]$ten) {
  if (Get-Service $ten -ErrorAction SilentlyContinue) { Stop-Service $ten -Force -ErrorAction SilentlyContinue }
}

function Cai-Va-Build {
  Viet-Buoc 'Cài thư viện, build giao diện, chạy migration'
  Push-Location $GOC_DU_AN
  try {
    Chay-Lenh 'npm ci (backend)' { npm.cmd ci --no-audit --no-fund }
    Chay-Lenh 'npm ci (giao diện)' { npm.cmd --prefix frontend ci --no-audit --no-fund }
    Chay-Lenh 'Build giao diện' { npm.cmd --prefix frontend run build }
    Chay-Lenh 'Migration' { npm.cmd run migrate }
  } finally { Pop-Location }
}

function Tao-Quan-Tri-Vien($cauHinh) {
  Viet-Buoc "Tạo quản trị viên $($cauHinh.emailAdmin)"
  Push-Location $GOC_DU_AN
  try {
    & node src/tao-quan-tri-vien.js $cauHinh.emailAdmin $cauHinh.matKhauAdmin $cauHinh.tenAdmin $cauHinh.sdtAdmin
    if ($LASTEXITCODE -ne 0) { Viet-Canh-Bao 'Không tạo được quản trị viên (có thể email đã tồn tại), bỏ qua.' }
  } finally { Pop-Location }
}

# Lệnh seed từ chối chạy khi NODE_ENV=production; dotenv không ghi đè biến đã có nên đặt tạm NODE_ENV cho riêng bước này.
function Nap-Du-Lieu-Demo([string]$matKhauDemo) {
  Viet-Buoc 'Nạp dữ liệu demo và đổi mật khẩu demo công khai'
  Push-Location $GOC_DU_AN
  try {
    $env:NODE_ENV = 'development'
    Chay-Lenh 'Nạp dữ liệu demo' { npm.cmd run seed -- --neu-chua-co }
    Remove-Item Env:NODE_ENV
    $env:MAT_KHAU_DEMO_MOI = $matKhauDemo
    Chay-Lenh 'Đổi mật khẩu demo' { node scripts/doi-mat-khau-demo.js }
  } finally {
    Remove-Item Env:NODE_ENV, Env:MAT_KHAU_DEMO_MOI -ErrorAction SilentlyContinue
    Pop-Location
  }
}

# Tạo hoặc cập nhật một dịch vụ NSSM: tự chạy khi khởi động máy, tự khởi động lại khi bị lỗi, xoay vòng nhật ký 10 MB.
function Dat-Dich-Vu([string]$ten, [string]$chuongTrinh, [string]$thamSo, [string]$thuMucChay, [string]$bienMoiTruong) {
  if (-not (Get-Service $ten -ErrorAction SilentlyContinue)) { Chay-Lenh "Tạo dịch vụ $ten" { nssm install $ten $chuongTrinh | Out-Null } }
  $caiDat = @(
    @('Application', $chuongTrinh), @('AppParameters', $thamSo), @('AppDirectory', $thuMucChay),
    @('AppStdout', (Join-Path $THU_MUC_NHAT_KY "$ten.log")), @('AppStderr', (Join-Path $THU_MUC_NHAT_KY "$ten-loi.log")),
    @('AppRotateFiles', '1'), @('AppRotateOnline', '1'), @('AppRotateBytes', '10485760'),
    @('Start', 'SERVICE_AUTO_START'), @('AppRestartDelay', '5000')
  )
  if ($bienMoiTruong) { $caiDat += , @('AppEnvironmentExtra', $bienMoiTruong) }
  foreach ($muc in $caiDat) { Chay-Lenh "Cấu hình $ten $($muc[0])" { nssm set $ten $muc[0] $muc[1] | Out-Null } }
  Chay-Lenh "Cấu hình $ten AppExit" { nssm set $ten AppExit Default Restart | Out-Null }
  Restart-Service $ten -Force
}

function Dat-Dich-Vu-Api {
  Viet-Buoc "Chạy backend thành dịch vụ Windows ($DICH_VU_API, cổng $CONG_API)"
  $node = (Get-Command node).Source
  Dat-Dich-Vu $DICH_VU_API $node 'src\server.js' $GOC_DU_AN 'NODE_ENV=production'
  for ($i = 0; $i -lt 30; $i++) {
    try {
      $phanHoi = Invoke-WebRequest "http://localhost:$CONG_API/api/health" -UseBasicParsing -TimeoutSec 3
      if ($phanHoi.StatusCode -eq 200) { Write-Host "Backend chạy: http://localhost:$CONG_API/api/health" -ForegroundColor Green; return }
    } catch { Start-Sleep -Seconds 2 }
  }
  throw "Backend không lên sau 60 giây. Xem nhật ký: $THU_MUC_NHAT_KY\$DICH_VU_API-loi.log"
}

function Tim-Caddy {
  $tep = Get-ChildItem (Join-Path $env:ChocolateyInstall 'lib\caddy') -Recurse -Filter caddy.exe -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($tep) { return $tep.FullName }
  return (Get-Command caddy).Source
}

# Caddy phục vụ frontend/dist, chuyển /api sang backend, tự xin và gia hạn chứng chỉ HTTPS của Let's Encrypt.
function Dat-Dich-Vu-Caddy([string]$tenMien, [string]$email) {
  Viet-Buoc "Cấu hình Caddy (HTTPS cho $tenMien)"
  New-Item -ItemType Directory -Force -Path $THU_MUC_CADDY | Out-Null
  $thuMucDist = (Join-Path $GOC_DU_AN 'frontend\dist') -replace '\\', '/'
  $thuMucDuLieu = (Join-Path $THU_MUC_CADDY 'du-lieu') -replace '\\', '/'
  $caddyfile = @"
{
    email $email
    storage file_system $thuMucDuLieu
}

$tenMien {
    encode gzip
    header {
        Strict-Transport-Security "max-age=31536000"
        X-Content-Type-Options "nosniff"
        X-Frame-Options "DENY"
        Referrer-Policy "strict-origin-when-cross-origin"
        -Server
    }
    handle /api/* {
        reverse_proxy localhost:$CONG_API
    }
    handle {
        root * $thuMucDist
        try_files {path} /index.html
        file_server
    }
}
"@
  $tepCaddy = Join-Path $THU_MUC_CADDY 'Caddyfile'
  [IO.File]::WriteAllText($tepCaddy, $caddyfile, (New-Object System.Text.UTF8Encoding $false))
  $caddy = Tim-Caddy
  Chay-Lenh 'Kiểm tra Caddyfile' { & $caddy validate --config $tepCaddy --adapter caddyfile }
  Dat-Dich-Vu $DICH_VU_CADDY $caddy "run --config $tepCaddy --adapter caddyfile" $THU_MUC_CADDY ''
}

function Dat-Tuong-Lua {
  Viet-Buoc 'Tường lửa: mở 80/443, chặn 3000/5173/5432 từ bên ngoài'
  Get-NetFirewallRule -DisplayName 'SuaChua - *' -ErrorAction SilentlyContinue | Remove-NetFirewallRule
  New-NetFirewallRule -DisplayName 'SuaChua - Web (80, 443)' -Direction Inbound -Protocol TCP -LocalPort 80, 443 -Action Allow | Out-Null
  New-NetFirewallRule -DisplayName 'SuaChua - Chan cong noi bo' -Direction Inbound -Protocol TCP -LocalPort 3000, 5173, 5432 -Action Block | Out-Null
}

# Sao lưu CSDL hằng ngày lúc 2 giờ sáng (định dạng custom của pg_dump), xóa bản cũ hơn 14 ngày.
function Dat-Sao-Luu([string]$matKhauCsdl) {
  Viet-Buoc "Sao lưu CSDL hằng ngày vào $THU_MUC_SAO_LUU"
  Khoa-Quyen-Thu-Muc $THU_MUC_SAO_LUU
  $tepLenh = Join-Path $THU_MUC_TRANG_THAI 'sao-luu.cmd'
  $noiDung = @(
    '@echo off',
    "set PGPASSWORD=$matKhauCsdl",
    "for /f %%i in ('powershell -NoProfile -Command ""Get-Date -Format yyyyMMdd-HHmm""') do set NGAY=%%i",
    """$THU_MUC_POSTGRES\bin\pg_dump.exe"" -U $USER_CSDL -h localhost -F c -f ""$THU_MUC_SAO_LUU\${TEN_CSDL}_%NGAY%.dump"" $TEN_CSDL",
    "forfiles /p ""$THU_MUC_SAO_LUU"" /m *.dump /d -14 /c ""cmd /c del @path"" 2>nul"
  ) -join "`r`n"
  Set-Content -Path $tepLenh -Value $noiDung -Encoding ASCII
  Chay-Lenh 'Tạo lịch sao lưu' { schtasks /Create /TN 'SuaChua - Sao luu CSDL' /TR $tepLenh /SC DAILY /ST 02:00 /RU SYSTEM /F | Out-Null }
}

function Kiem-Tra-Ten-Mien([string]$tenMien) {
  Viet-Buoc "Kiểm tra tên miền $tenMien"
  try {
    $ipCongKhai = (Invoke-RestMethod 'https://api.ipify.org' -TimeoutSec 10).Trim()
    $ipTenMien = (Resolve-DnsName $tenMien -Type A -ErrorAction Stop | Where-Object { $_.IPAddress } | Select-Object -First 1).IPAddress
    if ($ipTenMien -ne $ipCongKhai) { Viet-Canh-Bao "$tenMien trỏ về $ipTenMien, nhưng IP của VPS là $ipCongKhai. Caddy chưa xin được HTTPS cho đến khi sửa bản ghi A." }
    else { Write-Host "$tenMien trỏ đúng về $ipCongKhai" -ForegroundColor Green }
  } catch { Viet-Canh-Bao "Không kiểm tra được bản ghi A của $tenMien ($($_.Exception.Message))." }
}

function In-Ket-Qua([string]$tenMien) {
  Write-Host "`n============================================================" -ForegroundColor Green
  Write-Host " Xong. Mở https://$tenMien" -ForegroundColor Green
  Write-Host ' Lần đầu Caddy cần khoảng 1 phút để xin chứng chỉ HTTPS.'
  Write-Host " Nhật ký: $THU_MUC_NHAT_KY   Sao lưu: $THU_MUC_SAO_LUU"
  Write-Host ' Cập nhật sau này: git pull rồi chạy lại trien-khai-windows.bat'
  Write-Host ' Nếu nhà cung cấp VPS có tường lửa riêng: mở thêm cổng 80 và 443 ở đó.'
  Write-Host '============================================================' -ForegroundColor Green
}

function Chay-Trien-Khai {
  Khoa-Quyen-Thu-Muc $THU_MUC_TRANG_THAI
  New-Item -ItemType Directory -Force -Path $THU_MUC_NHAT_KY | Out-Null
  $lanDau = -not (Test-Path $TEP_CAU_HINH)
  $cauHinh = if ($lanDau) { Hoi-Cau-Hinh-Lan-Dau } else { Get-Content $TEP_CAU_HINH -Raw | ConvertFrom-Json }

  Kiem-Tra-Ten-Mien $cauHinh.tenMien
  Cai-Chocolatey
  Cai-Phan-Mem
  $matKhauCsdl = Doc-Hoac-Tao-Env $cauHinh.tenMien
  Chuan-Bi-Csdl $matKhauCsdl
  Dung-Dich-Vu-Neu-Co $DICH_VU_API
  Cai-Va-Build
  if ($lanDau) {
    Tao-Quan-Tri-Vien $cauHinh
    if ($cauHinh.napDemo) { Nap-Du-Lieu-Demo $cauHinh.matKhauDemo }
  }
  Dat-Dich-Vu-Api
  Dat-Dich-Vu-Caddy $cauHinh.tenMien $cauHinh.emailAdmin
  Dat-Tuong-Lua
  Dat-Sao-Luu $matKhauCsdl
  # Chỉ ghi cấu hình sau khi lần đầu chạy trọn vẹn, để lỗi giữa chừng thì lần sau vẫn hỏi và tạo quản trị viên.
  if ($lanDau) { @{ tenMien = $cauHinh.tenMien; emailAdmin = $cauHinh.emailAdmin } | ConvertTo-Json | Set-Content $TEP_CAU_HINH -Encoding UTF8 }
  In-Ket-Qua $cauHinh.tenMien
}

try {
  Chay-Trien-Khai
} catch {
  Write-Host "`nLỖI: $($_.Exception.Message)" -ForegroundColor Red
  Write-Host 'Sửa lỗi rồi chạy lại trien-khai-windows.bat (chạy lại an toàn, bước đã xong sẽ được bỏ qua).' -ForegroundColor Red
  exit 1
}
