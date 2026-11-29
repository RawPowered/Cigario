@ECHO OFF
SETLOCAL
SET "APP_HOME=%~dp0"
IF NOT DEFINED JAVA_HOME (
  WHERE java >NUL 2>&1
  IF ERRORLEVEL 1 (ECHO ERROR: Java is missing. Install Android Studio and its JDK. & EXIT /B 1)
  SET "JAVA_EXE=java.exe"
) ELSE (
  SET "JAVA_EXE=%JAVA_HOME%\bin\java.exe"
)
IF NOT EXIST "%APP_HOME%gradle\wrapper\gradle-wrapper.jar" (
  ECHO ERROR: Gradle wrapper JAR is missing. Run BUILD-APP.cmd from the kit root first.
  EXIT /B 1
)
"%JAVA_EXE%" -classpath "%APP_HOME%gradle\wrapper\gradle-wrapper.jar" org.gradle.wrapper.GradleWrapperMain %*
EXIT /B %ERRORLEVEL%
