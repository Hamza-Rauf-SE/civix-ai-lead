# Leads CSV Template Guide

## Overview
This CSV template is designed for easy lead data import. Users only need to fill in the customer information they have, and the system will handle all technical fields automatically.

## Required Fields
- **fullName**: Customer's full name (e.g., "John Doe")
- **phone**: Phone number with country code (e.g., "+1234567890")
- **email**: Customer's email address (e.g., "john@example.com")

## Optional Fields
- **street**: Street address (e.g., "123 Main St")
- **city**: City name (e.g., "New York")
- **state**: State abbreviation (e.g., "NY")
- **zip**: ZIP/Postal code (e.g., "10001")
- **birthday**: Date of birth in YYYY-MM-DD format (e.g., "1990-01-01")
- **notes**: Any additional notes about the lead (e.g., "Interested in life insurance")
- **quote**: Quote amount (e.g., "50000")
- **saleAmount**: Sale amount (e.g., "50000")
- **commission**: Commission amount (e.g., "5000")
- **costForLead**: Cost for acquiring this lead (e.g., "100")

## System-Generated Fields (Auto-filled)
These fields are automatically handled by the system and should NOT be included in your CSV:
- id
- agentId
- leadStatus
- lastSmsSent
- lastCalled
- numberOfCalls
- receivedOn
- transferredAt
- localTime
- scheduleTime
- transferred
- callStatus
- customFields
- dispositionTags
- title
- source

## Format Guidelines
1. **Phone Numbers**: Always include country code (e.g., "+1" for US)
2. **Dates**: Use YYYY-MM-DD format for birthdays
3. **Amounts**: Use numbers only (no currency symbols)
4. **Empty Fields**: Leave blank if information is not available

## Example
```csv
fullName,phone,email,street,city,state,zip,birthday,notes,quote,saleAmount,commission,costForLead
John Doe,+1234567890,john.doe@example.com,123 Main St,New York,NY,10001,1990-01-01,Interested in life insurance,50000,50000,5000,100
```

## Tips
- Save your CSV file as UTF-8 encoding
- Use commas to separate values
- Use double quotes around values that contain commas
- Test with a small batch first before importing large files
