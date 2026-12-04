# PHANTOM Kiro Agent Team

This repository defines four workspace agents under `.kiro/agents/`:

- **PHANTOM GUARDIAN** reviews security, privacy, and reliability.
- **PHANTOM ARCHITECT** reviews product and system architecture.
- **PHANTOM BUILDER** plans implementation and provides code guidance.
- **PHANTOM TESTER** designs and reviews quality assurance.

## Safety boundary

All four committed agent configurations currently grant only read access to the repository filesystem (`fs_read`). Their prompts prohibit file modification and deployment. In particular, PHANTOM BUILDER is intentionally an implementation planner in this initial configuration, not an autonomous code editor.

The configurations use the Kiro CLI workspace-agent JSON structure and should be validated with:

```cmd
kiro-cli agent validate --path .kiro\agents\phantom-guardian.json
kiro-cli agent validate --path .kiro\agents\phantom-architect.json
kiro-cli agent validate --path .kiro\agents\phantom-builder.json
kiro-cli agent validate --path .kiro\agents\phantom-tester.json
```

Run `kiro-cli agent list` from the repository root to confirm workspace discovery.

## Honest capability reporting

Creating these configuration files does not by itself prove that each agent has been exercised successfully. Validate and test each agent in Kiro CLI before describing it as tested. These files do not configure Kiro hooks, MCP integrations, or property-based test suites.
