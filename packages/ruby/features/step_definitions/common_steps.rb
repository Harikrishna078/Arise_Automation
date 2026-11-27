require 'cucumber'
require_relative '../../lib/automation_template/config_manager'
require_relative '../../lib/automation_template/driver_manager'

Before do
  @config = ConfigManager.new
  @driver_manager = DriverManager.new(@config)
  @backend = @driver_manager.start
end

After do
  @driver_manager&.stop
end

Given('I open the application') do
  @backend.navigate(@config.base_url)
end

Then('I should see page title containing {string}') do |text|
  title = @backend.title
  raise "Expected '#{text}' in title '#{title}'" unless title.include?(text)
end
