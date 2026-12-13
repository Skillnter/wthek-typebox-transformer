import { KitHttpError } from "http-error-kit";
import * as tb034 from "@sinclair/typebox";
import { Value as Value034 } from "@sinclair/typebox/value";
import { TypeCompiler as Compiler034 } from "@sinclair/typebox/compiler";
import * as tb033 from "typebox033";
import { Value as Value033 } from "typebox033/value";
import { TypeCompiler as Compiler033 } from "typebox033/compiler";
import * as tb032 from "typebox032";
import { Value as Value032 } from "typebox032/value";
import { TypeCompiler as Compiler032 } from "typebox032/compiler";
import * as tb1 from "typebox";
import { Value as Value1 } from "typebox/value";
import { Compile as Compile1 } from "typebox/compile";
import {
  KitTypeBoxTransformer,
  fromTypeBoxError,
  sanitizeTypeBoxIssue,
} from "../src";
import type { IKitTypeBoxIssue } from "../src";

const DATA = { email: "bob@x.io", password: "hunter2" };
const PATTERN = "^(?=.*\\d).{8,}$";

function failure(run: () => unknown): unknown {
  try {
    run();
  } catch (error) {
    return error;
  }
  throw new Error("expected a failure");
}

function issuesOf(error: unknown): IKitTypeBoxIssue[] {
  const kitError = fromTypeBoxError(error);
  expect(kitError).toBeInstanceOf(KitHttpError);
  const sent = JSON.stringify(kitError?.toJSON());
  expect(sent).not.toContain("hunter2");
  expect(sent).not.toContain("schema");
  return (kitError?.details as { issues: IKitTypeBoxIssue[] }).issues;
}

// Two failing fields, so "every issue" is visible.
const legacy = [
  ["0.34", tb034, Value034, Compiler034],
  ["0.33", tb033, Value033, Compiler033],
  ["0.32", tb032, Value032, Compiler032],
] as unknown as [string, typeof tb034, typeof Value034, typeof Compiler034][];

describe.each(legacy)(
  "@sinclair/typebox %s",
  (_version, { Type }, Value, TypeCompiler) => {
    const Login = Type.Object({
      email: Type.String({ minLength: 20 }),
      password: Type.String({ pattern: PATTERN }),
    });
    const expectBoth = (issues: IKitTypeBoxIssue[]): void => {
      expect(issues.map((issue) => issue.path)).toEqual([
        "/email",
        "/password",
      ]);
      for (const issue of issues) {
        expect(Object.keys(issue).sort()).toEqual(["message", "path", "type"]);
        expect(typeof issue.type).toBe("number");
      }
    };

    it("converts every issue of Value.Errors, as an array or an iterator", () => {
      expectBoth(issuesOf([...Value.Errors(Login, DATA)]));
      expectBoth(issuesOf(Value.Errors(Login, DATA)));
    });

    it("converts a compiled checker's Errors()", () => {
      expectBoth(issuesOf(TypeCompiler.Compile(Login).Errors(DATA)));
    });

    it("converts a single issue and an { errors } wrapper", () => {
      const first = Value.Errors(Login, DATA).First();
      expect(issuesOf(first)).toHaveLength(1);
      expectBoth(issuesOf({ errors: [...Value.Errors(Login, DATA)] }));
    });

    if (typeof (Value as { Assert?: unknown }).Assert === "function") {
      it("converts every issue of Value.Assert and Value.Parse", () => {
        expectBoth(issuesOf(failure(() => Value.Assert(Login, DATA))));
        expectBoth(issuesOf(failure(() => Value.Parse(Login, DATA))));
      });
    }
  },
);

describe("typebox 1.x", () => {
  const { Type } = tb1;
  const Login = Type.Object({
    email: Type.String({ minLength: 20 }),
    password: Type.String({ pattern: PATTERN }),
  });
  const expected = [
    {
      path: "/email",
      message: "must not have fewer than 20 characters",
      type: "minLength",
    },
    {
      path: "/password",
      message: `must match pattern "${PATTERN}"`,
      type: "pattern",
    },
  ];

  it("converts every issue of Value.Assert", () => {
    expect(issuesOf(failure(() => Value1.Assert(Login, DATA)))).toEqual(
      expected,
    );
  });

  it("converts Value.Parse, which reports only the first issue in TypeBox 1.x", () => {
    expect(issuesOf(failure(() => Value1.Parse(Login, DATA)))).toEqual([
      expected[0],
    ]);
  });

  it("converts Value.Errors and a compiled validator", () => {
    expect(issuesOf(Value1.Errors(Login, DATA))).toEqual(expected);
    expect(issuesOf(Compile1(Login).Errors(DATA))).toEqual(expected);
    expect(issuesOf(failure(() => Compile1(Login).Parse(DATA)))).toEqual([
      expected[0],
    ]);
  });
});

describe("errors that are not TypeBox validation failures", () => {
  it("returns null for TypeBox's other errors, which KitTypeBoxTransformer rethrows", () => {
    const create034 = failure(() => Value034.Create(tb034.Type.Never()));
    const create1 = failure(() => Value1.Create(tb1.Type.Never()));
    for (const error of [create034, create1]) {
      expect(fromTypeBoxError(error)).toBeNull();
      expect(() => KitTypeBoxTransformer(error)).toThrow(error as Error);
    }
  });

  it("returns null for other values", () => {
    for (const value of [
      new Error("x"),
      null,
      undefined,
      "error",
      42,
      [],
      [{ path: "/a", message: "x", type: "not a number" }],
      [{ path: "/a", message: "x", type: 1 }, { unrelated: true }],
      { errors: [] },
      { errors: "x" },
      { cause: { source: "Assert", errors: [{ nope: 1 }] } },
      { cause: { source: 1, errors: [] } },
      new Map(),
    ]) {
      expect(fromTypeBoxError(value)).toBeNull();
    }
  });

  it("falls back to the first issue when an AssertError's Errors() is empty or odd", () => {
    const first = { type: 54, path: "/a", message: "Expected string" };
    for (const Errors of [() => [], () => [{ odd: true }], undefined]) {
      const issues = issuesOf({ error: first, Errors });
      expect(issues).toEqual([first]);
    }
  });
});

describe("options and sanitizeTypeBoxIssue", () => {
  it("uses the message and status from the options", () => {
    const errors = [...Value034.Errors(tb034.Type.String(), 1)];
    const kitError = fromTypeBoxError(errors, {
      message: "Invalid input",
      statusCode: 422,
    });
    expect(kitError?.statusCode).toBe(422);
    expect(kitError?.message).toBe("Invalid input");
    expect(fromTypeBoxError(errors)?.statusCode).toBe(400);
    expect(fromTypeBoxError(errors)?.message).toBe("TypeBox Validation Failed");
    expect(() => KitTypeBoxTransformer(errors)).toThrow(KitHttpError);
  });

  it("keeps path, message and type of either major", () => {
    expect(
      sanitizeTypeBoxIssue({
        type: 54,
        path: "",
        message: "Expected string",
        value: "secret",
        schema: { pattern: "x" },
      } as never),
    ).toEqual({ path: "", message: "Expected string", type: 54 });
    expect(
      sanitizeTypeBoxIssue({
        keyword: "type",
        instancePath: "/a",
        message: "must be string",
        params: { type: "string" },
        schemaPath: "#/properties/a",
      } as never),
    ).toEqual({ path: "/a", message: "must be string", type: "type" });
  });
});
