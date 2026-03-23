#!/bin/bash

# Run ZAP in command line mode, dump Root CA cerficate into the specified file, run the automation jobs specified in the file, and override host and port settings of the main proxy
zap.sh -cmd -autorun /zap/zap-config-api.yml -host 0.0.0.0 -port 8080 \
  -config api.disablekey=true \
  -config api.addrs.addr.name=.* \
  -config api.addrs.addr.regex=true \
  -config network.connection.timeoutInSecs=60