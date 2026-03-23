// Import ScriptVars to set global variables
var ScriptVars = Java.type("org.zaproxy.zap.extension.script.ScriptVars");

// Teams configure custom headers for specific endpoints here
// Each header entry specifies the header name, value, and path patterns
var customHeaders = [
  {
    "name": "X-User-ID",
    "value": "test",
    "paths": ["/customers/*"]
  }
];

try {
  var customHeadersJson = JSON.stringify(customHeaders);
  ScriptVars.setGlobalVar("customHeaders", customHeadersJson);
  print("Custom headers configured successfully");
  print("Headers: " + customHeadersJson);
} catch (e) {
  print("Error loading custom headers: " + e);
}
