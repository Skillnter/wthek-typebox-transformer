# Official @wthek Extension – TypeBox Transformer for `http-error-kit`

**Convert TypeBox validation errors into structured `http-error-kit` errors — framework-free**

_Built for projects using [`http-error-kit`][http-error-kit], this utility transforms native TypeBox validation errors into rich, consistent `BadRequestError` responses._

> 💡 What the HEK?! Tired of parsing raw TypeBox errors? Let `@wthek/typebox-transformer` convert them into usable, standardized errors — no framework needed.

![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/skillnter/wthek-typebox-transformer/main.yml)
[![npm version](https://img.shields.io/npm/v/%40wthek%2Ftypebox-transformer?color=brightgreen)](https://www.npmjs.com/package/@wthek/typebox-transformer)
[![GitHub license](https://img.shields.io/github/license/skillnter/wthek-typebox-transformer?color=brightgreen)](LICENSE)
![NPM Type Definitions](https://img.shields.io/npm/types/%40wthek%2Ftypebox-transformer)
[![GitHub Issues](https://img.shields.io/github/issues/Skillnter/wthek-typebox-transformer)](https://github.com/Skillnter/wthek-typebox-transformer/issues)
![npm](https://img.shields.io/npm/dy/%40wthek%2Ftypebox-transformer)
[![Bundle Size](https://img.shields.io/bundlejs/size/%40wthek%2Ftypebox-transformer)](https://bundlejs.com/?q=%40wthek%2Ftypebox-transformer)
[![Codacy Badge](https://app.codacy.com/project/badge/Grade/256715e97d954a5cb5afd9cca3039419)](https://app.codacy.com/gh/Skillnter/wthek-typebox-transformer/dashboard?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_grade)
[![Codacy Badge](https://app.codacy.com/project/badge/Coverage/256715e97d954a5cb5afd9cca3039419)](https://app.codacy.com/gh/Skillnter/wthek-typebox-transformer/dashboard?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_coverage)
[![Socket Badge](https://socket.dev/api/badge/npm/package/@wthek/typebox-transformer/)](https://socket.dev/npm/package/@wthek/typebox-transformer/overview/)
[![Github Sponsors](https://img.shields.io/badge/GitHub%20Sponsors-30363D?&logo=GitHub-Sponsors&logoColor=EA4AAA)](https://github.com/sponsors/Skillnter)
[![Open Collective](https://img.shields.io/badge/Open%20Collective-3385FF?logo=open-collective&logoColor=white)](https://opencollective.com/skillnter)
[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?&logo=buy-me-a-coffee&logoColor=black)](https://www.buymeacoffee.com/skillnter)
[![Patreon](https://img.shields.io/badge/Patreon-F96854?logo=patreon&logoColor=white)](https://www.patreon.com/skillnter)
[![PayPal](https://img.shields.io/badge/PayPal-003087?logo=paypal&logoColor=fff)](https://www.paypal.me/skillnte)

## Features

- **Framework-Agnostic** – Works with any HTTP server: Express, Fastify, Hono, Koa, NestJS, Restify, etc.
- **Dual Conversion APIs** – Use `KitTypeBoxTransformer` (throwing) or `fromTypeBoxError` (non-throwing).
- **TypeBox 0.32–0.34 and 1.x** – `@sinclair/typebox` and the new `typebox` package, from ES modules and CommonJS.
- **Supports All TypeBox Error Formats** – `AssertError` / `ParseError` (every issue), `Value.Errors()` arrays and iterators, a compiled checker's `.Errors()`, or a single issue.
- **Safe issue details** – `details.issues` lists each issue's `path`, `message` and `type`, never the rejected value or your schema.
- **Configurable Options** – Customize the error message and HTTP status code (e.g. 422 Unprocessable Entity).
- **Formatter-Friendly** – Customize output using `KitHttpErrorConfig.configureFormatter`.
- **Composable** – Pairs seamlessly with `@wthek/*-middleware` extensions.

## Table of Contents

- [Installation](#installation)
- [Usage](#usage)
- [Options](#options)
- [Issue Details](#issue-details)
- [Migrating from 1.x](#migrating-from-1x)
- [AI Agent Integration](#ai-agent-integration)
- [Explore More WTHek Extensions](#explore-more-wthek-extensions)
- [People](#people)
- [Donations](#donations)
- [License](#license)

## Installation

```console
npm install @wthek/typebox-transformer http-error-kit
```

> **Peer dependencies:** install `http-error-kit` 2.x next to this package, as above. Your app and this package then share one copy of the kit, including its formatter configuration. TypeBox is an optional peer: `@sinclair/typebox` 0.32–0.34 or `typebox` 1.x, whichever you use. This package does not import it.

## Usage

### 1. `KitTypeBoxTransformer` (Throws)

Transforms any TypeBox validation error into a `KitHttpError` and throws it. If the error is not a TypeBox error, it is thrown unchanged.

```typescript
import { Type } from "@sinclair/typebox";
import { Value } from "@sinclair/typebox/value";
import { KitTypeBoxTransformer } from "@wthek/typebox-transformer";

const UserSchema = Type.Object({
  name: Type.String(),
  age: Type.Number({ minimum: 18 }),
});

try {
  Value.Assert(UserSchema, { name: "Hek", age: 14 }); // Fails validation
} catch (err) {
  KitTypeBoxTransformer(err); // Throws KitHttpError with status 400 and issues
}
```

> **`@sinclair/typebox` 0.32 to 0.33.3:** `Value.Assert` and `Value.Parse` were added in 0.33.4. On earlier versions, check the data with `Value.Check` and pass `[...Value.Errors(UserSchema, data)]` (or a compiled checker's `.Errors(data)`) to the transformer, as in the next section.

### 2. `fromTypeBoxError` (Non-throwing)

Converts a TypeBox validation error into a `KitHttpError` instance or returns `null` if the error is not a recognized TypeBox error.

```typescript
import { Type } from "@sinclair/typebox";
import { Value } from "@sinclair/typebox/value";
import { fromTypeBoxError } from "@wthek/typebox-transformer";

const kitError = fromTypeBoxError([...Value.Errors(UserSchema, data)]);
if (kitError) {
  throw kitError; // your @wthek middleware sends the 400
}
```

### 3. TypeBox 1.x

The same functions work with the `typebox` package:

```typescript
import { Type } from "typebox";
import { Value } from "typebox/value";
import { KitTypeBoxTransformer } from "@wthek/typebox-transformer";

try {
  Value.Assert(UserSchema, data);
} catch (err) {
  KitTypeBoxTransformer(err);
}
```

In TypeBox 1.x, `Value.Assert` and `Value.Errors` report every issue; `Value.Parse` stops at the first one.

### With Options

```typescript
import { KitTypeBoxTransformer } from "@wthek/typebox-transformer";

try {
  Value.Assert(UserSchema, data);
} catch (err) {
  KitTypeBoxTransformer(err, {
    message: "Invalid payload provided",
    statusCode: 422, // Unprocessable Entity
  });
}
```

## Options

| Option       | Type     | Default                       | Description                                                |
| :----------- | :------- | :---------------------------- | :--------------------------------------------------------- |
| `message`    | `string` | `"TypeBox Validation Failed"` | Custom error message for the transformed error.            |
| `statusCode` | `number` | `400`                         | Custom HTTP status code to assign to the validation error. |

### With Express / Fastify / Hono / Koa / NestJS

Use the transformer early in your error-handling pipeline — before applying framework-specific middleware like:

- [@wthek/express-middleware][@wthek/express-middleware]
- [@wthek/fastify-middleware][@wthek/fastify-middleware]
- [@wthek/hono-middleware][@wthek/hono-middleware]
- [@wthek/koa-middleware][@wthek/koa-middleware]
- [@wthek/nestjs-middleware][@wthek/nestjs-middleware]

This ensures validation errors are transformed into `http-error-kit` errors early, allowing WTHek middleware to handle them cleanly.

### Custom Formatting with `KitHttpErrorConfig`

```typescript
import { KitHttpErrorConfig } from "http-error-kit";

KitHttpErrorConfig.configureFormatter(
  (statusCode, message, details, ...args) => ({
    code: statusCode,
    msg: message,
    extra: details,
    traceId: args[0] || "0fcb44cb-4f09-4900-8c4f-73ddd37ffe0a",
  }),
);
```

## Issue Details

Each issue in `details.issues` has only these fields:

| Field     | TypeBox 0.32–0.34                                | TypeBox 1.x                              |
| :-------- | :----------------------------------------------- | :--------------------------------------- |
| `path`    | JSON Pointer, such as `"/users/0/age"`           | JSON Pointer (`instancePath`)            |
| `message` | `"Expected number to be greater or equal to 18"` | `"must be >= 18"`                        |
| `type`    | Numeric `ValueErrorType`                         | JSON Schema keyword, such as `"minimum"` |

TypeBox's own issues also carry the rejected `value` and the `schema` (with its patterns and limits). Those are dropped, so a password that fails a pattern is never sent back. `sanitizeTypeBoxIssue()` is exported if you build responses yourself.

Errors from TypeBox that are not validation failures (an invalid schema, for example) are not converted: `fromTypeBoxError` returns `null` and `KitTypeBoxTransformer` rethrows them.

## Migrating from 1.x

- **`details.issues` no longer holds the rejected value or your schema.** 1.x sent TypeBox's issues as they are, including `value` (a password that failed a pattern, for example) and `schema`. 2.0 sends only `path`, `message` and `type`. Update clients that read `issue.value`, `issue.schema` or `issue.errors`.
- **Every issue from `Value.Assert`:** 1.x sent only the first one.
- **TypeBox 1.x** (the `typebox` package) is supported.
- **ES modules:** TypeBox 0.34 errors from an ES module app are recognised (1.x missed them, so they became `500`s).
- **Peer dependencies:** `http-error-kit` 2.x; `@sinclair/typebox` and `typebox` are both optional peers now, so only the one you use is installed.

## AI Agent Integration

When building with AI coding assistants (Claude Code, Cursor, GitHub Copilot, Antigravity, Devin), add the following directive to your project's `.cursorrules`, `.github/copilot-instructions.md`, or system prompt:

```markdown
### TypeBox Validation Error Rule

- When validating input with TypeBox, transform validation failures into `http-error-kit` errors using `@wthek/typebox-transformer`.
- For synchronous schema assertions: wrap in `try ... catch (err)` and invoke `KitTypeBoxTransformer(err)`.
- For `Value.Errors()` flows: convert directly with `fromTypeBoxError([...Value.Errors(schema, data)])`.
- Pair with `@wthek/*-middleware` to automatically serialize validation issues into structured HTTP responses.
```

## Explore More WTHek Extensions

The WTHek ecosystem continues to grow with new extensions to simplify error handling across various frameworks and libraries. Stay updated with the latest tools that integrate seamlessly with `http-error-kit`.

**Check out the official list of extensions**: [Official Extensions List](https://github.com/Skillnter/http-error-kit/wiki/Official-Extensions-List)

## People

The original author of the project is [Himanshu Bansal][skillnter]

## Sponsorship & Support

`@wthek/typebox-transformer` is free and open source. If it saves you time, here is how you can support its development.

### For companies

- **Sponsor the project:** [GitHub Sponsors](https://github.com/sponsors/Skillnter). Company sponsors get their logo in this README.
- **Enterprise support:** available as part of the [Tidelift Subscription](https://tidelift.com/funding/github/npm/@wthek/typebox-transformer). Tidelift gives you commercial support and maintenance for the open-source dependencies you use, and pays the maintainers of the exact packages you depend on.

### For individuals

- [GitHub Sponsors](https://github.com/sponsors/Skillnter)
- [Buy Me A Coffee](https://www.buymeacoffee.com/skillnter)
- [PayPal](https://www.paypal.me/skillnte)
- [Patreon](https://www.patreon.com/skillnter)
- [Open Collective](https://opencollective.com/skillnter)

You can also use the following:

![BTC: bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf](https://img.shields.io/badge/BTC-bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf-brightgreen)

![ETH: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/ETH-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

![BNB: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/BNB-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

## License

`@wthek/typebox-transformer` project is open-sourced software licensed under the [MIT license](LICENSE) by [Himanshu Bansal][skillnter].

[skillnter]: https://github.com/Skillnter/
[http-error-kit]: https://www.npmjs.com/package/http-error-kit
[@wthek/express-middleware]: https://www.npmjs.com/package/@wthek/express-middleware
[@wthek/fastify-middleware]: https://www.npmjs.com/package/@wthek/fastify-middleware
[@wthek/hono-middleware]: https://www.npmjs.com/package/@wthek/hono-middleware
[@wthek/koa-middleware]: https://www.npmjs.com/package/@wthek/koa-middleware
[@wthek/nestjs-middleware]: https://www.npmjs.com/package/@wthek/nestjs-middleware
