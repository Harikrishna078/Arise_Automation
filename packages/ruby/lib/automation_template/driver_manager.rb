require 'playwright'
require_relative 'config_manager'

class PlaywrightBackend
  def initialize(config)
    @config = config
    @playwright = nil
    @browser = nil
    @page = nil
  end

  def launch
    @playwright = Playwright.create(playwright_cli_executable_path: ENV['PLAYWRIGHT_CLI'])
    @browser = @playwright.chromium.launch(headless: @config.headless?)
    @page = @browser.new_page
  end

  def quit
    @browser&.close
    @playwright&.stop
  end

  def navigate(url)
    @page.goto(url)
  end

  def title
    @page.title
  end
end

class SeleniumBackend
  require 'selenium-webdriver'

  def initialize(config)
    @config = config
    @driver = nil
  end

  def launch
    options = Selenium::WebDriver::Chrome::Options.new
    options.add_argument('--headless=new') if @config.headless?
    @driver = Selenium::WebDriver.for(:chrome, options: options)
  end

  def quit
    @driver&.quit
  end

  def navigate(url)
    @driver.get(url)
  end

  def title
    @driver.title
  end
end

class DriverManager
  def initialize(config)
    @config = config
    @backend = nil
  end

  def start
    @backend ||= (@config.backend == 'selenium' ? SeleniumBackend.new(@config) : PlaywrightBackend.new(@config))
    @backend.launch
    @backend
  end

  def stop
    @backend&.quit
    @backend = nil
  end
end
