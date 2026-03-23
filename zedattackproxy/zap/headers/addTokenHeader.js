// Import HttpSender class for checking the request initiator
var HttpSender = Java.type("org.parosproxy.paros.network.HttpSender");
// Import ScriptVars to access global script variables
var ScriptVars = Java.type("org.zaproxy.zap.extension.script.ScriptVars");

/**
 * This function is called before a request is sent.
 * It adds an Authorization header with a Bearer token if:
 *   - The request is not initiated by authentication
 *   - The request is in scope
 */
function sendingRequest(msg, initiator, helper) {
  if (initiator !== HttpSender.AUTHENTICATION_INITIATOR && msg.isInScope()) {
    // Set the Authorization header using the global 'access_token' variable
    msg
      .getRequestHeader()
      .setHeader(
        "Authorization",
        "Bearer " + ScriptVars.getGlobalVar("access_token")
      );
  }
}

/**
 * This function is called after a response is received.
 * Currently, it does nothing but can be extended as needed.
 */
function responseReceived(msg, initiator, helper) {}