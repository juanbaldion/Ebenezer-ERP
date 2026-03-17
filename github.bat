@echo off
echo =========================================
echo   Iniciando respaldo del CRM en GitHub...
echo =========================================
echo.

:: 1. Empacar todos los archivos nuevos o modificados
git add .

:: 2. Preguntar por el mensaje del guardado
set /p mensaje="Escribe que cambios hiciste (ej. 'cree la pestana de pacientes'): "

:: 3. Crear el punto de restauracion con ese mensaje
git commit -m "%mensaje%"

:: 4. Empujar los datos a la nube
echo.
echo Subiendo el codigo a la nube...
git push

echo.
echo =========================================
echo   ¡Sincronizacion completada con exito!
echo =========================================
pause