param(
    [Parameter(Mandatory=$true)] [string]$FilePath,
    [Parameter(Mandatory=$true)] [string]$ApiKey,
    [string]$BinId = '',
    [switch]$Create
)

if(-not (Test-Path $FilePath)){
    Write-Error "Archivo no encontrado: $FilePath"
    exit 1
}

$body = Get-Content -Raw -Path $FilePath

try{
    if($Create -or [string]::IsNullOrEmpty($BinId)){
        # Create new bin
        $url = 'https://api.jsonbin.io/v3/b'
        $resp = Invoke-RestMethod -Method Post -Uri $url -Headers @{ 'X-Master-Key' = $ApiKey; 'Content-Type' = 'application/json' } -Body $body
        # Try to obtain id from response
        $id = $null
        if($resp -and $resp.metadata -and $resp.metadata.id){ $id = $resp.metadata.id }
        elseif($resp -and $resp.id){ $id = $resp.id }
        if($id){ Write-Output "Bin creado: $id"; exit 0 } else { Write-Output "Bin creado pero no se obtuvo ID. Respuesta:"; $resp | ConvertTo-Json -Depth 5; exit 0 }
    } else {
        # Update existing bin
        $url = "https://api.jsonbin.io/v3/b/$BinId"
        $resp = Invoke-RestMethod -Method Put -Uri $url -Headers @{ 'X-Master-Key' = $ApiKey; 'Content-Type' = 'application/json' } -Body $body
        Write-Output "Guardado en bin: $BinId"
        exit 0
    }
}catch{
    Write-Error "Error: $($_.Exception.Message)"
    exit 1
}
