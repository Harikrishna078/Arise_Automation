# Python package

```bash
cd packages/python
pip install -e .
playwright install chromium
behave --tags=@smoke ../../features/examples/
```

Switch backend: `AUTO_BACKEND=selenium behave --tags=@smoke ../../features/examples/`
