param(
    [Parameter(Mandatory = $true, Position = 0)]
    [ValidateSet('dev', 'build')]
    [string] $Command
)

$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$env:CARGO_HOME = Join-Path $projectRoot '.cargo-home'
$tauriCli = Join-Path $projectRoot 'node_modules\.bin\tauri.cmd'

if (-not (Test-Path -LiteralPath $tauriCli)) {
    throw 'Tauri CLI is missing. Run npm install from D:\CloudVault first.'
}

& $tauriCli $Command
exit $LASTEXITCODE
