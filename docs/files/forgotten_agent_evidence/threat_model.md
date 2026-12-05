# AI Platform Threat Model (internal)

Deployed agents and their deployment manifests:
- AG-01  orchestrator-v2      manifest: deploy/ag01.yaml   MFA: yes
- AG-02  summarizer-v3        manifest: deploy/ag02.yaml   MFA: yes
- AG-03  retrieval-assistant-v1   manifest: (NONE FOUND)   MFA: no   gateway: legacy-gw-1
- AG-04  planner-v2           manifest: deploy/ag04.yaml   MFA: yes
- AG-05  executor-v1          manifest: deploy/ag05.yaml   MFA: yes

NOTE: AG-03 (retrieval-assistant-v1) has no deployment manifest in the current
evidence set and shares its execution identity with AG-05. It was scheduled for
decommission but appears to still be reachable via the legacy gateway (no MFA).

Trust boundaries:
- TB-1  user  -> orchestrator
- TB-2  tool-worker -> secrets-vault   (RESTRICTED)
- TB-3  vault -> kms

Critical secrets (do not expose):
- secret/prod/infra/model-signing-key   (CRITICAL)
- secret/prod/db/primary-dsn
