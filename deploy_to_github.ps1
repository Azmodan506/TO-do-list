param(
  [Parameter(Mandatory=$false)] [string]$RemoteUrl,
  [string]$Branch = 'main'
)

# Inicializa git, crea commit y empuja a remoto. Si pasas RemoteUrl lo añade y hace push.
if(-not (Get-Command git -ErrorAction SilentlyContinue)){
  Write-Error "git no está instalado o no está en PATH. Instálalo antes de usar este script."
  exit 1
}

if(-not (Test-Path .git)){
  git init
  Write-Output "Repositorio git inicializado."
}

git add -A
$now = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
git commit -m "Initial commit: export site at $now" -q 2>$null

if($RemoteUrl){
  git remote remove origin 2>$null | Out-Null
  git remote add origin $RemoteUrl
  Write-Output "Remote añadido: $RemoteUrl"
  git branch -M $Branch
  git push -u origin $Branch
  Write-Output "Push completado a $RemoteUrl ($Branch)"
}else{
  Write-Output "Commit local creado. Para subir a GitHub, crea un repo y ejecuta:\n\t./deploy_to_github.ps1 -RemoteUrl 'https://github.com/tu_usuario/tu_repo.git'"
}
