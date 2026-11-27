from behave import given, then, when

from automation_template.utils.locator_map import resolve_locator


@given("I open the application")
def step_open_app(context):
    context.backend.navigate(context.config_manager.get_base_url())


@when('I login as "{role}"')
def step_login(context, role):
    creds = context.config_manager.get_role_credentials(role)
    email = creds["email"] or f"{role}@example.com"
    password = creds["password"] or "password"
    context.backend.navigate(context.config_manager.get_base_url())
    context.backend.type(resolve_locator("login", "email"), email)
    context.backend.type(resolve_locator("login", "password"), password)
    context.backend.click(resolve_locator("login", "submit"))


@when('I click "{name}"')
def step_click(context, name):
    key = name.lower().replace(" ", "")
    try:
        locator = resolve_locator("login", key)
    except KeyError:
        locator = f'[data-testid="{name}"]'
    context.backend.click(locator)


@when('I enter "{value}" in "{field}"')
def step_enter(context, value, field):
    key = field.lower().replace(" ", "")
    try:
        locator = resolve_locator("login", key)
    except KeyError:
        locator = f'[name="{field}"]'
    context.backend.type(locator, value)


@then('I should see page title containing "{text}"')
def step_title_contains(context, text):
    title = context.backend.get_title()
    assert text in title, f'Expected title to contain "{text}" but got "{title}"'


@then('I should see "{text}"')
def step_should_see(context, text):
    title = context.backend.get_title()
    url = context.backend.get_current_url()
    assert text in title or text in url, f'Expected to see "{text}"'


@then('I should be on page "{page}"')
def step_on_page(context, page):
    title = context.backend.get_title()
    url = context.backend.get_current_url()
    assert page.lower() in title.lower() or page.lower() in url.lower(), f'Expected page "{page}"'
