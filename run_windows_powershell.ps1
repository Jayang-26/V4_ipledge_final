Set-Location -LiteralPath $PSScriptRoot
Start-Process powershell -ArgumentList '-NoExit','-Command','py -m http.server 8000' 
Start-Sleep -Seconds 2
Start-Process 'http://localhost:8000'
