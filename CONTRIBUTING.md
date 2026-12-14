# Contributing to HealthWatch NE

Thank you for contributing to **HealthWatch NE** (`SIH26-01`). Please follow these guidelines to keep the codebase clean, accessible, and dependency-free.

## Development Workflow

1. Fork the repository and create a feature branch (`git checkout -b feat/your-feature`).
2. Keep HTML, CSS, data, and JS responsibilities separated across `index.html`, `src/css/`, `src/data/`, and `src/js/`.
3. Maintain WCAG 2.1 AA accessibility:
   - Use semantic elements and proper `<label for="...">` associations.
   - Ensure keyboard navigation (`Tab`, `Enter`, `Escape`) works for all interactive controls and modals.
   - Avoid `type="module"` script tags in `index.html` so direct `file://` previews remain functional.
4. Run the validation suite before opening a pull request:

```bash
python tests/validate.py
```

5. Open a Pull Request describing your changes and verification steps.
