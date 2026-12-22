@echo off
setlocal
cd /d "%~dp0"
if not exist .env (
 echo Salin .env dari proyek lama terlebih dahulu. Baca README.md.
 goto gagal
)
if not exist node_modules\.bin\next.cmd (
 call npm ci
 if errorlevel 1 goto gagal
)
call npm run db:generate
if errorlevel 1 goto gagal
echo Memeriksa status migrasi. Tidak ada migrasi atau seed otomatis.
call npx prisma migrate status
if errorlevel 1 goto gagal
choice /C YN /M "Buat akun pustakawan baru? Y untuk pertama kali, N jika sudah punya"
if errorlevel 2 goto mulai
node scripts\akun.mjs
if errorlevel 1 goto gagal
:mulai
echo Buka alamat Local yang muncul setelah Ready. Hentikan dengan Ctrl+C.
call npm run dev -- --hostname 127.0.0.1
exit /b
:gagal
echo Periksa pesan di atas dan README.md. Jangan reset database.
pause
exit /b 1
