// This function is called during the script loading to obtain a list of the names of the required configuration parameters.
// For the client-credentials flow, only the endpoint to which the authentication message needs to be sent has to be specified.
function getRequiredParamsNames(){
  return ["endpointForAuthentication"];
}

// This function is called during the script loading to obtain a list of the names of the optional configuration parameters.
// The client credentials flow does require "scope" as optional parameter
function getOptionalParamsNames(){
  return ["scope"];
}

// This function is called during the script loading to obtain a list of the names of the parameters that are required,
// as credentials, for each User configured corresponding to an Authentication using this script
// The client credentials flow requires a client_id and client_secret, equivalent to a username and password.
function getCredentialsParamsNames(){
  return ["clientId", "clientSecret"];
}

// ZAP scripts use the protocol defined in JSR 223 (https://www.jcp.org/en/jsr/detail?id=223) to interface with the underlying 
// Java code of ZAP. This means that we can access Java objects from within the JavaScript code.
// Here, we import the relevant Java types for later use.
var HttpRequestHeader = Java.type('org.parosproxy.paros.network.HttpRequestHeader');
var HttpHeader = Java.type('org.parosproxy.paros.network.HttpHeader');
var URI = Java.type('org.apache.commons.httpclient.URI');
var ScriptVars = Java.type('org.zaproxy.zap.extension.script.ScriptVars');

// This authentication function implements the client credentials flow from OAuth 2.0. It uses the client_id and client_secret 
// to obtain an access token from the authorization server.
function authenticate(helper, paramsValues, credentials) {
  print("\nAuthenticating via JavaScript script...");

  var endpoint = paramsValues.get("endpointForAuthentication");
  var requestUri = new URI(endpoint, false);
  var requestMethod = HttpRequestHeader.POST;
  var requestHeader = new HttpRequestHeader(requestMethod, requestUri, HttpHeader.HTTP11);
  var msg = helper.prepareMessage();
  
  msg.setRequestHeader(requestHeader);
  
  var client_id = credentials.getParam("clientId");
  var client_secret = credentials.getParam("clientSecret");
  // Build the POST body
  var body = "grant_type=client_credentials&client_id=" + client_id + "&client_secret=" + client_secret;
  // Add scope if provided
  var scope = paramsValues.get("scope");
  if (scope && scope.trim().length > 0) {
    body += "&scope=" + encodeURIComponent(scope);
  }

  msg.setRequestBody(body);
  msg.getRequestHeader().setContentLength(msg.getRequestBody().length());
  helper.sendAndReceive(msg);

  var response = msg.getResponseBody().toString();
  var json = JSON.parse(response);
  var token = json.access_token;

  if (token) {
    ScriptVars.setGlobalVar("access_token", token);
    print("\nAccess token retrieved and set to variable access_token.");
  } else {
    print("\nFailed to retrieve access token.");
  }

  return msg;
}