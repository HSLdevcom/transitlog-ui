import React from "react";
import {render} from "@testing-library/react";
import {print} from "graphql";
import {journeyQuery} from "../../queries/JourneyQuery";
import ApcTooltip from "./ApcTooltip";

jest.mock("react-leaflet", () => ({Tooltip: ({children}) => children}));
jest.mock("../../stores/UIStore", () => ({languageState: {language: "en"}}));
jest.mock("../../constants", () => ({
  ...jest.requireActual("../../constants"),
  TIMEZONE: "Europe/Helsinki",
}));

const apc = {
  type: "APC",
  recordedAt: "2024-07-01T21:04:05Z",
  receivedAt: "2024-07-01T21:06:07Z",
  vehicleLoadRatio: 0,
  totalPassengersIn: 0,
};

test("asks for the APC stop without colliding with the Stop object on stop events", () => {
  expect(print(journeyQuery)).toMatch(
    /on JourneyPassengerCountEvent \{[^}]*apcStopId: stop\b/
  );
});

test("shows the matching stop and observation time after midnight, keeping zero counts", () => {
  const journey = {
    events: [
      {stop: {stopId: "123", name: "Other stop"}},
      {stop: null},
      {stop: {stopId: "1234", name: "Kamppi"}},
    ],
  };
  const {getByText, queryByText} = render(
    <ApcTooltip journey={journey} event={{...apc, stopId: null, apcStopId: "1234"}} />
  );
  getByText("Kamppi (1234)");
  getByText("00:04:05");
  getByText("0");
  getByText("0%");
  expect(queryByText(/Other stop/)).toBeNull();
});

test("uses the ID alone for an unknown stop and handles winter time", () => {
  const {getByText} = render(
    <ApcTooltip event={{...apc, stopId: "987", recordedAt: "2024-01-01T07:01:02Z"}} />
  );
  getByText("987");
  getByText("09:01:02");
});

test.each([undefined, null, "bad date"])("omits missing details (%s)", (recordedAt) => {
  const {getByText, queryByText} = render(
    <ApcTooltip event={{...apc, recordedAt, stopId: null, apcStopId: null}} />
  );
  expect(queryByText(/Stop:|Time:|Invalid date/)).toBeNull();
  getByText("0%");
});

test("does not display stale details when the current event is cleared", () => {
  const {container, rerender} = render(<ApcTooltip event={{...apc, stopId: "123"}} />);
  rerender(<ApcTooltip event={null} />);
  expect(container.textContent).toBe("");
});
