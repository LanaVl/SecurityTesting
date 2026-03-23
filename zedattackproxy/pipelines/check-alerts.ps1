<#
.SYNOPSIS
    Checks whether ZAP alerts are present in a SARIF file.
.DESCRIPTION
    Checks whether ZAP alerts of the severity provided or higher are present in a SARIF file, and exits with
    non-zero code if so.
.PARAMETER SarifFilePath
    A path to the SARIF file.
.PARAMETER Severity
    The lowest severity that the script will fail on.
#>
param(
    [Parameter(Mandatory = $true)]
    [string]
    $SarifFilePath,

    [Parameter(Mandatory = $true)]
    [string]
    [ValidateSet('informational', 'low', 'medium', 'high')]
    $Severity
)

$SarifLevels = @(
    'none'
    'note'
    'warning'
    'error'
)

$ZapSeverityMapping = @{
    'informational' = 'note'
    'low'           = 'note'
    'medium'        = 'warning'
    'high'          = 'error'
}

$LowestSarifLevel = $ZapSeverityMapping[$Severity]
$LowestIndex = $SarifLevels.IndexOf($LowestSarifLevel)

for ($i = $LowestIndex; $i -lt $SarifLevels.Count; $i++)
{
    $CurrentLevel = $SarifLevels[$i]
    Write-Output "Looking for SARIF level '$CurrentLevel'..."
    $AlertsFound = $(Select-String """level"":\s*""$CurrentLevel""" -Path "$SarifFilePath" -Quiet)

    if ($AlertsFound)
    {
        Write-Output "##vso[task.logissue type=error]Found one or more alerts of severity '$Severity' or higher."
        exit 1
    }
}

Write-Output "Found no alerts of severity '$Severity' or higher."
