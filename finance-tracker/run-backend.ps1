$envFile = Join-Path $PSScriptRoot ".env"

if (-not (Test-Path $envFile)) {
  Write-Error "Missing $envFile. Copy .env.example to .env and add the database credentials."
  exit 1
}

Get-Content $envFile | ForEach-Object {
  $line = $_.Trim()
  if ($line -and -not $line.StartsWith("#") -and $line.Contains("=")) {
    $separatorIndex = $line.IndexOf("=")
    $name = $line.Substring(0, $separatorIndex).Trim()
    $value = $line.Substring($separatorIndex + 1).Trim()
    if (
      ($value.StartsWith('"') -and $value.EndsWith('"')) -or
      ($value.StartsWith("'") -and $value.EndsWith("'"))
    ) {
      $value = $value.Substring(1, $value.Length - 2)
    }
    [Environment]::SetEnvironmentVariable($name, $value, "Process")
  }
}

& (Join-Path $PSScriptRoot "mvnw.cmd") spring-boot:run
