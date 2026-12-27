param(
    [Parameter(Mandatory = $true, Position = 0)]
    [ValidateSet('dev', 'build')]
    [string] $Command
)

$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$env:CARGO_HOME = Join-Path $projectRoot '.cargo-home'
$projectLibclang = Join-Path $projectRoot '.tools\libclang\runtime\runtimes\win-x64\native'
if ((Test-Path -LiteralPath (Join-Path $projectLibclang 'libclang.dll')) -and -not $env:LIBCLANG_PATH) {
    $env:LIBCLANG_PATH = $projectLibclang
}
$tauriCli = Join-Path $projectRoot 'node_modules\.bin\tauri.cmd'

if (-not (Test-Path -LiteralPath $tauriCli)) {
    throw 'Tauri CLI is missing. Run npm install from D:\CloudVault first.'
}

& $tauriCli $Command
exit $LASTEXITCODE
