<#
.SYNOPSIS
  Set a local HTTP proxy explicitly for the Windows ChatGPT/Codex backend.
.DESCRIPTION
  Run with FlClash active and ChatGPT/Codex fully closed.
  Defaults to FlClash mixed-port 7890. If different: .\Fix-Codex-Network.ps1 -Port 12345
  Checks HTTPS CONNECT, backs up the existing Codex .env, and preserves unrelated settings.
  Does not change system proxy, FlClash rules, auth.json or config.toml.
  Based on https://github.com/openai/codex/issues/56149
#>
[CmdletBinding()]
param(
    [ValidateRange(1, 65535)]
    [int]$Port = 7890
)
$ErrorActionPreference = 'Stop'
$proxy = "http://127.0.0.1:$Port"
$curl = Get-Command curl.exe -ErrorAction Stop
# The public endpoint can return 403 without a session; CONNECT=200 confirms the HTTP tunnel.
$result = & $curl.Source --silent --output NUL --connect-timeout 5 --max-time 15 --proxy $proxy --noproxy no-proxy.invalid --write-out '%{http_connect} %{http_code}' 'https://chatgpt.com/'
if ($LASTEXITCODE -ne 0 -or "$result" -notmatch '^200 [1-5][0-9][0-9]$') {
    throw "Proxy check failed: $proxy (CONNECT/HTTP: $result). Check FlClash's active mixed port and retry with -Port. No files changed."
}

$homeDir = if ([string]::IsNullOrWhiteSpace($env:CODEX_HOME)) {
    Join-Path $env:USERPROFILE '.codex'
} else {
    [Environment]::ExpandEnvironmentVariables($env:CODEX_HOME)
}
$envFile = Join-Path $homeDir '.env'
$lines = @()
if (Test-Path -LiteralPath $envFile) {
    $lines = @([IO.File]::ReadAllLines($envFile))
}
# Do not lose existing NO_PROXY hosts.
$noProxy = @('localhost', '127.0.0.1', '::1')
foreach ($line in $lines) {
    if ($line -match '^\s*(?:export\s+)?NO_PROXY\s*=\s*(.*)$') {
        $value = $Matches[1].Trim().Trim('"', "'")
        $noProxy += @($value -split ',' | ForEach-Object { $_.Trim() } | Where-Object { $_ })
    }
}
$noProxy = @($noProxy | Select-Object -Unique)
$kept = @($lines | Where-Object {
    $_ -notmatch '^\s*(?:export\s+)?(?:HTTP_PROXY|HTTPS_PROXY|ALL_PROXY|NO_PROXY)\s*='
})
$newLines = @($kept) + @(
    "HTTP_PROXY=$proxy"
    "HTTPS_PROXY=$proxy"
    "ALL_PROXY=$proxy"
    "NO_PROXY=$($noProxy -join ',')"
)
if (!(Test-Path -LiteralPath $homeDir)) {
    New-Item -Path $homeDir -ItemType Directory -Force | Out-Null
}
if (Test-Path -LiteralPath $envFile) {
    $backup = "$envFile.bak.$([DateTime]::UtcNow.ToString('yyyyMMdd-HHmmss-ffff'))"
    Copy-Item -LiteralPath $envFile -Destination $backup -ErrorAction Stop
    Write-Host "Backup: $backup"
}
[IO.File]::WriteAllLines($envFile, [string[]]$newLines, [Text.UTF8Encoding]::new($false))
Write-Host "Codex proxy saved: $proxy"
Write-Host "Restart ChatGPT/Codex completely and test a new conversation."
