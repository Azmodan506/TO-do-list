param(
  [Parameter(Mandatory=$false)] [string]$SiteId,
  [Parameter(Mandatory=$false)] [string]$AuthToken
)

# Script para desplegar con Netlify CLI si está instalado.
# Si no está instalado, muestra instrucciones para desplegar desde la web.

if(-not (Get-Command netlify -ErrorAction SilentlyContinue)){
  Write-Output "Netlify CLI no está instalado. Puedes instalarlo con: npm install -g netlify-cli"
  Write-Output "Alternativa: sube el repo a GitHub y conecta el repo desde app.netlify.com -> Sites -> New site from Git -> Choose repository"
  exit 0
}

if($AuthToken){
  $env:NETLIFY_AUTH_TOKEN = $AuthToken
}

if($SiteId){
  Write-Output "Desplegando directorio actual (.) al site $SiteId (producción)..."
  netlify deploy --prod --dir . --site $SiteId
}else{
  Write-Output "Desplegando (interactivo) — selecciona o crea un site en Netlify cuando se solicite."
  netlify deploy --dir .
}
