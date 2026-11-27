# Getting started — Python

```powershell
cd packages/python
pip install -e .
playwright install chromium
$env:AUTO_ENV="dev"
$env:AUTO_BACKEND="playwright"
$env:AUTO_HEADLESS="true"
behave --tags=@smoke
```

Switch backend: `$env:AUTO_BACKEND="selenium"`

Steps live in `automation_template/steps/common_steps.py`.  
Hooks load via `features/examples/environment.py` at repo root.
