# Hebrew-Only Conversion Script
# Automates conversion of all remaining files from useLanguage to direct Hebrew

$filesToConvert = @(
    "src\app\(app)\dashboard\page.tsx",
    "src\app\(app)\bookings\page.tsx",
    "src\app\(app)\bookings\new\page.tsx",
    "src\app\(app)\profile\page.tsx",
    "src\app\admin\layout.tsx",
    "src\app\admin\page.tsx",
    "src\app\admin\trainees\[id]\page.tsx"
)

foreach ($file in $filesToConvert) {
    $filePath = $file
    if (Test-Path $filePath) {
        Write-Host "Converting $file..." -ForegroundColor Yellow
        
        # Read content
        $content = Get-Content $filePath -Raw
        
        # Remove useLanguage import
        $content = $content -replace 'import \{ useLanguage \} from "@/contexts/LanguageContext";', 'import { hebrew } from "@/lib/hebrew";'
        $content = $content -replace "import \{ useLanguage \} from '@/contexts/LanguageContext';", "import { hebrew } from '@/lib/hebrew';"
        
        # Remove useLanguage hook usage
        $content = $content -replace '\s*const \{ t(?:, language)?(?:, setLanguage)?(?:, isRTL)? \} = useLanguage\(\);', ''
        
        # Replace t. with hebrew.
        $content = $content -replace '\bt\.', 'hebrew.'
        
        # Write back
        Set-Content -Path $filePath -Value $content -NoNewline
        
        Write-Host "✓ Converted $file" -ForegroundColor Green
    } else {
        Write-Host "✗ File not found: $file" -ForegroundColor Red
    }
}

Write-Host "`nConversion complete!" -ForegroundColor Cyan
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Remove language switcher from profile page" -ForegroundColor White
Write-Host "2. Remove 'language' variable usage in admin pages" -ForegroundColor White
Write-Host "3. Delete src/contexts/LanguageContext.tsx" -ForegroundColor White
Write-Host "4. Delete src/lib/translations.ts" -ForegroundColor White
