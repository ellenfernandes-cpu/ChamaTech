@echo off
cd /d "%~dp0chamatech"
echo === Publicar ChamaTech v2 no Docker Hub ===
echo.
echo 1/4 Login no Docker Hub (usuario ellenfer)...
docker login
if errorlevel 1 goto erro
echo 2/4 Construindo as imagens da API e do frontend...
docker compose build api frontend
if errorlevel 1 goto erro
echo 3/4 Enviando ellenfer/chamatech-api:2.0 ...
docker push ellenfer/chamatech-api:2.0
if errorlevel 1 goto erro
echo 4/4 Enviando ellenfer/chamatech-frontend:2.0 ...
docker push ellenfer/chamatech-frontend:2.0
if errorlevel 1 goto erro
echo.
echo Pronto! Imagens v2 publicadas no Docker Hub.
docker compose up -d api frontend
pause
exit /b 0
:erro
echo.
echo Algo falhou. Confira se o Docker Desktop esta aberto e se o login deu certo.
pause
exit /b 1
