from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    PROJECT_NAME: str = "SEO Analyzer"
    VERSION: str = "0.1.0"
    DATABASE_URL: str = "mysql+aiomysql://user:password@localhost:3306/seo_analyzer"
    REDIS_URL: str = "redis://localhost:6379/0"
    
    model_config = SettingsConfigDict(env_file=".env", case_sensitive=True)

settings = Settings()
