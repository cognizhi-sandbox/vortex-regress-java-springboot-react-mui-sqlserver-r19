# Answer 11: Release and rollout

**Question.** Release and rollout: how should the product be released? Proposed: a Docker image run with Docker Compose, built and tested by GitHub Actions, previews with a stand-in sign-in provider, staging against the real Entra ID, and one release for both features (Record a time entry first, then Review entries). Is that right, and who approves a release?

**Answer.** As proposed: GitHub Actions builds and tests, Docker Compose runs the image, a preview uses the stand-in provider, staging uses Entra ID; both features ship together, and the project owner approves the release.

**Answered by.** the autopilot policy (no person read it)

## Facts

- release.delivery: GitHub Actions, Docker image, Docker Compose
- release.environments: preview, staging
- release.approver: project owner
