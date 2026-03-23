// Import HttpSender class for checking the request initiator
var HttpSender = Java.type("org.parosproxy.paros.network.HttpSender");
// Import ScriptVars to access global script variables set by automation framework
var ScriptVars = Java.type("org.zaproxy.zap.extension.script.ScriptVars");

/**
 * This function is called before a request is sent.
 * It adds custom headers to requests based on configuration in zap-config.yml
 * 
 * Headers are defined in the env.vars.customHeaders section of zap-config.yml
 */
function sendingRequest(msg, initiator, helper) {
  // Only add headers to in-scope requests that are not authentication requests
  if (initiator !== HttpSender.AUTHENTICATION_INITIATOR && msg.isInScope()) {
    
    var requestPath = msg.getRequestHeader().getURI().getPath();
    
    // Get custom headers from ScriptVars (set by automation framework from zap-config.yml)
    var customHeadersJson = ScriptVars.getGlobalVar("customHeaders");
    
    if (!customHeadersJson) {
      // No custom headers configured
      return;
    }
    
    try {
      var customHeaders = JSON.parse(customHeadersJson);
      
      if (!Array.isArray(customHeaders)) {
        print("ERROR: customHeaders must be an array");
        return;
      }
      
      // Process each header configuration
      for (var i = 0; i < customHeaders.length; i++) {
        var headerConfig = customHeaders[i];
        
        if (!headerConfig.name || !headerConfig.value) {
          print("WARN: Skipping header config - missing name or value");
          continue;
        }
        
        var shouldAdd = true;
        
        // Check if this header should be added based on path patterns
        if (headerConfig.paths && Array.isArray(headerConfig.paths)) {
          shouldAdd = false;
          
          for (var j = 0; j < headerConfig.paths.length; j++) {
            if (matchesPattern(requestPath, headerConfig.paths[j])) {
              shouldAdd = true;
              break;
            }
          }
        }
        
        if (shouldAdd) {
          msg.getRequestHeader().setHeader(headerConfig.name, headerConfig.value);
        }
      }
    } catch (e) {
      print("ERROR parsing customHeaders: " + e);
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
