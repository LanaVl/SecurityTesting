// Import ScriptVars to set global variables
var ScriptVars = Java.type("org.zaproxy.zap.extension.script.ScriptVars");

// Teams configure custom payloads for specific endpoints here
// Each payload entry specifies the HTTP method, path pattern, and request body

var customPayloads = [
  {
    "method": "POST",
    "path": "/customers",
    "body": "{\"name\":\"SecurityTest\",\"employees\":100,\"contactInfo\":{\"name\":\"Test User\",\"email\":\"test@example.com\"}}",
    "contentType": "application/json"
  }
];

try {
  var customPayloadsJson = JSON.stringify(customPayloads);
  ScriptVars.setGlobalVar("customPayloads", customPayloadsJson);
  print("Custom payloads configured successfully");
  print("Payloads: " + customPayloadsJson);
} catch (e) {
  print("Error loading custom payloads: " + e);
}
