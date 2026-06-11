# Blostem DB Integration Orchestration Script
# Set password for local Postgres
$env:PGPASSWORD = "12345678"
$PSQL = "C:\Program Files\PostgreSQL\18\bin\psql.exe"

Write-Host "==============================================" -ForegroundColor Green
Write-Host "BLOSTEM PRODUCTION DATABASE INTEGRATION START" -ForegroundColor Green
Write-Host "==============================================" -ForegroundColor Green

# 1. Create blostem_fd database if it does not exist
Write-Host "Step 1: Verifying blostem_fd database..." -ForegroundColor Yellow
$dbExists = &$PSQL -U postgres -h localhost -t -c "SELECT 1 FROM pg_database WHERE datname='blostem_fd';"
if ($dbExists -ne 1) {
    Write-Host "Creating database 'blostem_fd'..." -ForegroundColor Cyan
    &$PSQL -U postgres -h localhost -c "CREATE DATABASE blostem_fd;"
} else {
    Write-Host "Database 'blostem_fd' already exists." -ForegroundColor Gray
}

# 2. Deploy Schema DDL
Write-Host "Step 2: Deploying Production DDL Schema..." -ForegroundColor Yellow
&$PSQL -U postgres -h localhost -d blostem_fd -f "d:\Blostem-projects\chatbot\db\production_schema.sql"
if ($LASTEXITCODE -ne 0) {
    Write-Error "Failed to deploy database schema!"
    Exit 1
}

# 3. Migrate and Merge Dumps Data
Write-Host "Step 3: Running Cross-Database Data Merging..." -ForegroundColor Yellow
&$PSQL -U postgres -h localhost -d blostem_fd -f "d:\Blostem-projects\chatbot\db\migrate_data.sql"
if ($LASTEXITCODE -ne 0) {
    Write-Error "Failed to migrate data!"
    Exit 1
}

# 4. Run Validation Checks
Write-Host "Step 4: Running Validation & Consistency Checks..." -ForegroundColor Yellow
$usersCount = &$PSQL -U postgres -h localhost -d blostem_fd -t -c "SELECT COUNT(*) FROM master_users;"
$profileCount = &$PSQL -U postgres -h localhost -d blostem_fd -t -c "SELECT COUNT(*) FROM user_profile;"
$fdCount = &$PSQL -U postgres -h localhost -d blostem_fd -t -c "SELECT COUNT(*) FROM fd_master;"
$portfolioCount = &$PSQL -U postgres -h localhost -d blostem_fd -t -c "SELECT COUNT(*) FROM user_portfolio;"
$maturityCount = &$PSQL -U postgres -h localhost -d blostem_fd -t -c "SELECT COUNT(*) FROM maturity_tracker;"

Write-Host "--- INTEGRATION VERIFICATION ---" -ForegroundColor Green
Write-Host "MASTER_USERS count:     $($usersCount.Trim())" -ForegroundColor Cyan
Write-Host "USER_PROFILE count:     $($profileCount.Trim())" -ForegroundColor Cyan
Write-Host "FD_MASTER products:     $($fdCount.Trim())" -ForegroundColor Cyan
Write-Host "USER_PORTFOLIO holdings:$($portfolioCount.Trim())" -ForegroundColor Cyan
Write-Host "MATURITY_TRACKER count: $($maturityCount.Trim())" -ForegroundColor Cyan

if ([int]$portfolioCount -gt 0) {
    Write-Host "SUCCESS: Database integration validated successfully!" -ForegroundColor Green
} else {
    Write-Warning "WARNING: Portfolio counts are zero. Check mapping filters."
}

Write-Host "==============================================" -ForegroundColor Green
Write-Host "INTEGRATION ORCHESTRATION COMPLETED" -ForegroundColor Green
Write-Host "==============================================" -ForegroundColor Green
