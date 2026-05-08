import { useEffect, useState } from "react";

import { apiClient, getApiBaseUrl } from "./modules/api-client/client";
import type { ProductContract } from "./modules/api-client/types";
import {
  type ContractSummary,
  createContractSummary,
} from "./modules/safety-ui/operations-summary";

type ContractLoadState =
  | { status: "loading" }
  | {
      contract: ProductContract;
      status: "ready";
    }
  | {
      message: string;
      status: "error";
    };

const initialState: ContractLoadState = { status: "loading" };

/** SiteWalk Sentinel operations application shell. */
function App() {
  const [loadState, setLoadState] = useState<ContractLoadState>(initialState);
  const contractSummary =
    loadState.status === "ready"
      ? createContractSummary(loadState.contract)
      : null;

  useEffect(() => {
    const controller = new AbortController();

    async function loadProductContract(signal: AbortSignal) {
      try {
        const { data, error, response } = await apiClient.GET(
          "/api/product-contract",
          { signal },
        );

        if (signal.aborted) {
          return;
        }

        if (data === undefined) {
          setLoadState({
            message: describeContractLoadFailure(response.status, error),
            status: "error",
          });
          return;
        }

        setLoadState({
          contract: data,
          status: "ready",
        });
      } catch (error: unknown) {
        if (signal.aborted || isAbortError(error)) {
          return;
        }

        setLoadState({
          message: describeThrownContractError(error),
          status: "error",
        });
      }
    }

    void loadProductContract(controller.signal);

    return () => {
      controller.abort();
    };
  }, []);

  return (
    <main className="operations-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">SiteWalk Sentinel</p>
          <h1>{contractSummary?.referenceZoneName ?? "Critical zone"}</h1>
        </div>
        <div className="status-pill">Backend contract: {loadState.status}</div>
      </header>

      <section className="workspace" aria-label="Safety operations workspace">
        <div
          className="video-stage"
          role="img"
          aria-label="Emergency exit camera view"
        >
          <div className="camera-frame">
            <div className="zone-outline">
              <span>Critical zone</span>
            </div>
            <div className="obstruction-marker">
              {contractSummary?.referenceObservationState ?? "Monitoring"}
            </div>
            <div className="timestamp">
              {contractSummary?.referenceEvidenceTimestamp ??
                "Awaiting contract"}
            </div>
          </div>
        </div>

        <aside className="incident-rail" aria-label="Incident state">
          {loadState.status === "loading" ? (
            <p className="muted">Connecting to {getApiBaseUrl()}</p>
          ) : null}

          {loadState.status === "error" ? (
            <div className="alert-block">
              <h2>{loadState.message}</h2>
              <p>{getApiBaseUrl()}</p>
            </div>
          ) : null}

          {loadState.status === "ready" && contractSummary !== null ? (
            <ContractPanel
              contract={loadState.contract}
              summary={contractSummary}
            />
          ) : null}
        </aside>
      </section>
    </main>
  );
}

function describeContractLoadFailure(status: number, error: unknown): string {
  const detail = describeUnknownError(error);

  if (detail.length === 0) {
    return `Backend contract unavailable (${status})`;
  }

  return `Backend contract unavailable (${status}): ${detail}`;
}

function describeThrownContractError(error: unknown): string {
  const detail = describeUnknownError(error);

  if (detail.length === 0) {
    return "Backend contract request failed";
  }

  return `Backend contract request failed: ${detail}`;
}

function describeUnknownError(error: unknown): string {
  if (typeof error === "string") {
    return error;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "";
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

function ContractPanel({
  contract,
  summary,
}: {
  contract: ProductContract;
  summary: ContractSummary;
}) {
  return (
    <>
      <section className="panel-section">
        <p className="eyebrow">Primary workflow</p>
        <h2>{summary.primaryWorkflowLabel}</h2>
        <dl className="incident-facts">
          <div>
            <dt>Zone</dt>
            <dd>{summary.referenceZoneName}</dd>
          </div>
          <div>
            <dt>Observed</dt>
            <dd>{summary.referenceObservationState}</dd>
          </div>
          <div>
            <dt>Incident</dt>
            <dd>{summary.referenceIncidentState}</dd>
          </div>
          <div>
            <dt>Severity</dt>
            <dd>{contract.reference_incident.severity}</dd>
          </div>
        </dl>
      </section>

      <section className="panel-section">
        <p className="eyebrow">Observation states</p>
        <ul className="token-list">
          {summary.observationStateLabels.map((label) => (
            <li key={label}>{label}</li>
          ))}
        </ul>
      </section>

      <section className="panel-section">
        <p className="eyebrow">Incident states</p>
        <ul className="token-list">
          {summary.incidentStateLabels.map((label) => (
            <li key={label}>{label}</li>
          ))}
        </ul>
      </section>

      <section className="panel-section">
        <p className="eyebrow">Backend provider boundaries</p>
        <ul className="boundary-list">
          {summary.providerBoundaryLabels.map((label) => (
            <li key={label}>{label}</li>
          ))}
        </ul>
      </section>
    </>
  );
}

export default App;
