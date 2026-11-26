# Algo Lab DSA

A public, read-only learning site for beginner data structures and algorithms. Arrays and Strings have interactive operation traces, complexity explanations, and complete LeetCode practice walkthroughs. The remaining topics are listed in [content/topics.json](content/topics.json) in curriculum order and will be added one topic at a time.

## Run locally

Use Node.js 20.12 or later:

```sh
npm run dev
```

Open `http://127.0.0.1:3000` for Arrays or `http://127.0.0.1:3000/strings.html` for Strings. `npm run check` checks JavaScript syntax, and `npm test` runs the lesson, API, and solution tests.

## Contribute a problem

The accepted community path is one **new** JSON file at `content/problems/<enabled-topic>/<leetcode-slug>.json` per review pull request. Lesson, application, server, topic configuration, and workflow files are owner maintained. See [CONTRIBUTING.md](CONTRIBUTING.md) for the schema and required GitHub branch settings.

Problem submissions through the API remain closed until the owner configures a positive `PROBLEM_LIMIT_PER_TOPIC` and server-only GitHub credentials. Published lessons and problems remain readable without that configuration. GitHub branch protection and the required `allow-problem-content-only` check must be enabled in repository settings; the workflow file alone does not protect `main`.

## License

The project code and documentation are available under the [MIT License](LICENSE). LeetCode problems remain the property of their respective owners; this site links to the official problem pages and provides original explanations and solutions.
