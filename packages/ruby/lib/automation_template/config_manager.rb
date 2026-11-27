require 'yaml'
require 'pathname'

module PathUtil
  def self.repo_root
    Pathname.new(__dir__).join('..', '..', '..', '..').expand_path
  end

  def self.config_dir
    repo_root.join('config')
  end
end

class ConfigManager
  def initialize(env = ENV.fetch('AUTO_ENV', 'dev'))
    default = YAML.load_file(PathUtil.config_dir.join('default.yaml'))
    env_file = PathUtil.config_dir.join('environments', "#{env}.yaml")
    @merged = default.merge(env_file.exist? ? YAML.load_file(env_file) : {})
    @merged['automation'] ||= {}
    @merged['automation']['backend'] = ENV.fetch('AUTO_BACKEND', 'playwright')
    @merged['automation']['headless'] = ENV.fetch('AUTO_HEADLESS', 'false') == 'true'
  end

  def base_url
    @merged['baseUrl'] || 'https://example.com'
  end

  def headless?
    @merged.dig('automation', 'headless') == true
  end

  def backend
    ENV.fetch('AUTO_BACKEND', @merged.dig('automation', 'backend') || 'playwright')
  end
end
