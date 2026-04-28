# Test Star 6 Security Testing Task 2

## Repository Preparation
Push only the relevant, filtered code to this new repository.
Remove all unnecessary application and infrastructure code.
Keep only the CI/CD setup and files required for running ZAP UI testing.
If needed, clean remaining code to ensure only ZAP testing functionality stays.
Adapt ZAP UI Solution

## Register user in the new web app
https://webapp-xgczr7dk5pfqs.azurewebsites.net 
Make sure user can login 
Replace the dummy app target with:
https://webapp-xgczr7dk5pfqs.azurewebsites.net 
Update playwright script(s) to support this new target
Update ZAP configuration and solution code to support this new target.

## Pipeline
Create an Azure DevOps pipeline that:
Runs ZAP scan against the Nop Commerce web app
Generates a security report