# Reading public provider reports

[Compare reports on the website](https://sebastienspiess.ch/machine-room/providers/)

| Provider | Source | What the report covers |
| --- | --- | --- |
| Mistral AI | [Summary](https://status.mistral.ai/api/v2/summary.json) and [incidents](https://status.mistral.ai/api/v2/incidents.json) | Current service status and recent incidents available from the provider. |
| xAI | [Status RSS](https://status.x.ai/feed.xml) | Repeated updates to an event are grouped together. The feed can cover only a limited period. |
| AWS Bedrock | [AWS Health](https://health.aws.amazon.com/health/status) · [Public events](https://health.aws.amazon.com/public/currentevents) | Public Bedrock events by region. Account health and the availability of individual models are outside this feed. |

## Run from the repository root

Use Python 3.10 or newer. The standalone readers use the standard library and require no credentials.

~~~sh
python3 -B providers/check.py
~~~

The offline tests use synthetic reports. To read the three public sources over HTTPS, run the following command.

~~~sh
python3 -B providers/providers.py
~~~

The command writes one JSON report to standard output. `observed_at` is the time of the check. `providers` contains the current reports. `histories` includes recent provider records for Mistral and xAI. AWS history on the website comes from repeated observations and is outside this example.

A feed can be incomplete or unreachable. A gap in coverage cannot establish uptime. Read the source, time and scope before comparing providers.

## Interface

[The browser interface](interface/) uses the website’s shared assets and status and history endpoints. It covers additional providers. Running the standalone script does not start the website or populate those endpoints. This archive includes no stored observations or private server configuration.
