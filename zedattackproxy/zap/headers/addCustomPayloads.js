// Import HttpSender class for checking the request initiator
var HttpSender = Java.type("org.parosproxy.paros.network.HttpSender");
// Import ScriptVars to access global script variables
var ScriptVars = Java.type("org.zaproxy.zap.extension.script.ScriptVars");

/**
 * This function is called before a request is sent.
 * It modifies request bodies based on configuration in loadCustomPayloads.js
 */
function sendingRequest(msg, initiator, helper) {
  // Only modify in-scope requests that are not authentication requests
  if (initiator !== HttpSender.AUTHENTICATION_INITIATOR && msg.isInScope()) {
    
    var requestPath = msg.getRequestHeader().getURI().getPath();
    var requestMethod = msg.getRequestHeader().getMethod();
    
    // Get custom payloads from ScriptVars
    var customPayloadsJson = ScriptVars.getGlobalVar("customPayloads");
    
    if (!customPayloadsJson) {
      return;
    }
    
    try {
      var customPayloads = JSON.parse(customPayloadsJson);
      
      if (!Array.isArray(customPayloads)) {
        return;
      }
      
      // Process each payload configuration
      for (var i = 0; i < customPayloads.length; i++) {
        var payloadConfig = customPayloads[i];
        
        if (!payloadConfig.method || !payloadConfig.path || !payloadConfig.body) {
          continue;
        }
        
        // Check if method and path match
        if (requestMethod === payloadConfig.method && matchesPattern(requestPath, payloadConfig.path)) {
          // Set the request body
          msg.setRequestBody(payloadConfig.body);
          msg.getRequestHeader().setContentLength(msg.getRequestBody().length());
          
          // Set Content-Type if specified
          if (payloadConfig.contentType) {
            msg.getRequestHeader().setHeader("Content-Type", payloadConfig.contentType);
          }
        }
      }
    } catch (e) {
      print("ERROR processing custom payloads: " + e);
    }
  }
}

function matchesPattern(path, pattern) {
  var regexPattern = pattern
    .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*');
  
  var regex = new RegExp('^' + regexPattern + '$');
  return regex.test(path);
}

function responseReceived(msg, initiator, helper) {}
