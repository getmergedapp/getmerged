#requires -version 5.1
<#
.SYNOPSIS
    GetMerged Chrome 扩展本地构建脚本（Windows / PowerShell）。

.DESCRIPTION
    校验 manifest、图标与核心文件，调用 node 做 JavaScript 语法检查，
    然后将扩展打包为 dist/getmerged-chrome-extension.zip。

.PARAMETER Output
    输出 ZIP 的相对路径，默认 dist/getmerged-chrome-extension.zip。

.EXAMPLE
    pwsh -File .\build.ps1
    powershell -ExecutionPolicy Bypass -File .\build.ps1
#>
[CmdletBinding()]
param(
    [string]$Output = "dist\getmerged-chrome-extension.zip"
)

$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot

Write-Host "==> 正在校验 GetMerged 扩展..."

# 1. 校验 manifest.json
$manifestPath = Join-Path (Get-Location) 'manifest.json'
try {
    $manifest = Get-Content -LiteralPath $manifestPath -Raw -Encoding UTF8 | ConvertFrom-Json
} catch {
    throw "manifest.json 不是合法的 JSON：$($_.Exception.Message)"
}
if ([string]::IsNullOrWhiteSpace($manifest.name)) { throw 'manifest.json 缺少 name 字段' }
if ([string]::IsNullOrWhiteSpace($manifest.description)) { throw 'manifest.json 缺少 description 字段' }
Write-Host "✓ manifest.json 合法（$($manifest.name) v$($manifest.version)）"

# 2. 校验图标资源
foreach ($size in 16, 32, 48, 128) {
    $iconPath = Join-Path 'icons' "icon$size.png"
    if (-not (Test-Path -LiteralPath $iconPath)) { throw "缺少图标：$iconPath" }
}
Write-Host '✓ 图标 16/32/48/128 齐全'

# 3. 校验核心文件
$coreFiles = 'popup.html', 'popup.js', 'popup.css', 'content.js', 'content.css', 'background.js'
foreach ($file in $coreFiles) {
    if (-not (Test-Path -LiteralPath $file)) { throw "缺少核心文件：$file" }
}
Write-Host '✓ 核心脚本与样式齐全'

# 4. JavaScript 语法检查（需要 Node.js，未安装则跳过）
$node = Get-Command node -ErrorAction SilentlyContinue
if ($node) {
    foreach ($js in 'background.js', 'content.js', 'popup.js') {
        & $node.Source --check $js
        if ($LASTEXITCODE -ne 0) { throw "JavaScript 语法检查失败：$js" }
    }
    Write-Host '✓ JavaScript 语法检查通过'
} else {
    Write-Warning '未找到 node，已跳过 JavaScript 语法检查'
}

# 5. 打包 ZIP（排除构建脚本、dist、.git 等非扩展文件）
$distDir = Join-Path (Get-Location) 'dist'
if (Test-Path -LiteralPath $distDir) { Remove-Item -LiteralPath $distDir -Recurse -Force }
New-Item -ItemType Directory -Path $distDir | Out-Null

$zipPath = Join-Path (Get-Location) $Output
$zipDir = Split-Path -Parent $zipPath
if (-not (Test-Path -LiteralPath $zipDir)) { New-Item -ItemType Directory -Path $zipDir -Force | Out-Null }
if (Test-Path -LiteralPath $zipPath) { Remove-Item -LiteralPath $zipPath -Force }

$excludedNames = 'dist', '.git', '.DS_Store', 'build.sh', 'build.ps1', 'build.cmd'
$items = Get-ChildItem -Force | Where-Object { $excludedNames -notcontains $_.Name }
Compress-Archive -Path $items.FullName -DestinationPath $zipPath -CompressionLevel Optimal

# 6. 校验 ZIP 根目录存在 manifest.json（Chrome 加载/ZIP 上传要求）
Add-Type -AssemblyName System.IO.Compression.FileSystem
$archive = [System.IO.Compression.ZipFile]::OpenRead($zipPath)
try {
    if (-not ($archive.Entries | Where-Object { $_.FullName -eq 'manifest.json' })) {
        throw 'ZIP 根目录缺少 manifest.json，打包结构不正确'
    }
} finally {
    $archive.Dispose()
}

$size = [math]::Round((Get-Item -LiteralPath $zipPath).Length / 1KB, 1)
Write-Host "✓ 扩展打包成功：$Output（$size KB）"
Write-Host ''
Write-Host '==> 本地加载：打开 chrome://extensions（或 edge://extensions），开启“开发人员模式”，'
Write-Host '    点击“加载已解压的扩展程序”，选择本 extension 目录即可。'
Write-Host '==> 分发上传：使用 dist 目录中的 ZIP 文件。'
