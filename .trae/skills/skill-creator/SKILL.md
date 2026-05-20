---
name: "skill-creator"
description: "Creates and manages custom SKILLs for the workspace. Invoke when user wants to create, update, or manage custom skills/plugins/agents."
---

# Skill Creator

This skill helps create and manage custom SKILLs for extending workspace capabilities.

## Capabilities

1. **Skill Creation**: Guide users through creating new SKILLs with proper structure, frontmatter, and detailed instructions.
2. **Skill Management**: Update, rename, or remove existing SKILLs in the workspace.
3. **Skill Validation**: Validate SKILL.md files for correct format, required fields, and best practices.
4. **Skill Templates**: Provide templates for common skill types (analyst, developer, designer, tester, etc.).
5. **Skill Discovery**: List and describe all available SKILLs in the workspace.

## When to Invoke

- User wants to create a new skill or plugin
- User asks to add custom capabilities to the workspace
- User mentions "skill", "plugin", "agent", or "extension"
- User wants to modify or delete an existing skill
- User asks "what skills are available?"

## Workflow

1. Understand what capability the user wants to add
2. Determine skill name, description, and scope
3. Create `.trae/skills/<skill-name>/SKILL.md` with proper frontmatter
4. Write comprehensive skill instructions in the body
5. Validate the skill structure and frontmatter
6. Confirm the skill is ready for use

## SKILL Structure

Each skill requires:
- **Directory**: `.trae/skills/<skill-name>/`
- **File**: `SKILL.md` with frontmatter (`name`, `description`) and body content

The `description` must include: (1) what the skill does, (2) when to invoke it. Keep under 200 characters.

## Best Practices

- Use clear, descriptive skill names (kebab-case)
- Write actionable trigger conditions in the description
- Keep instructions focused and practical
- Include workflow steps and output formats
- Use consistent formatting across all skills