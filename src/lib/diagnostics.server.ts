import { AsyncLocalStorage } from "node:async_hooks";

export const requestId = new AsyncLocalStorage<string>();

export type InspectionFailure =
  | "authentication"
  | "quota"
  | "model_unavailable"
  | "temporarily_unavailable"
  | "request_rejected"
  | "network"
  | "provider_failure"
  | "missing_credentials"
  | "empty_response"
  | "invalid_response"
  | "invalid_mission"
  | "invalid_evaluation";

// Keep the log contract closed. Never spread an exception, headers or request data here.
export function reportFailure(
  failure:
    | { event: "inspection"; code: InspectionFailure }
    | { event: "page"; code: "render" }
    | { event: "page" | "request"; code: "exception" | "response"; status: number },
) {
  console.error("Clutterbug", {
    requestId: requestId.getStore(),
    event: failure.event,
    code: failure.code,
    ...("status" in failure ? { status: failure.status } : {}),
  });
}
