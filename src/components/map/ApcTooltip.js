import React from "react";
import moment from "moment-timezone";
import {TIMEZONE} from "../../constants";
import {Tooltip} from "react-leaflet";
import {observer} from "mobx-react-lite";
import styled from "styled-components";
import {text} from "../../helpers/text";

const TooltipWrapper = styled.div`
  min-width: max-content;
`;

const ApcDataRow = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-start;
  font-size: ${(p) => (p.small ? `0.875rem` : "0.95rem")};
  padding: 0.5rem 0.75rem 0.5rem 0.5rem;

  &:nth-child(odd) {
    background: var(--lightest-grey);
  }

  svg {
    margin-right: 0.5rem;
  }
`;

const ApcPropertyValue = styled.span`
  padding-left: 5px;
  color: ${(props) => (props.color ? props.color : "var(--blue)")};
`;

const StopValue = styled(ApcPropertyValue)`
  max-width: 16rem;
  white-space: normal;
  overflow-wrap: anywhere;
`;

// React Leaflet mounts tooltip children on first open. Look up names only then.
const ApcEventDetails = observer(({event, journey}) => {
  const stopId = event.stopId || event.apcStopId;
  const stop =
    stopId &&
    journey?.events?.find(({stop}) => stop?.stopId === stopId && stop.name)?.stop;
  const timestamp = event.recordedAt
    ? moment.tz(event.recordedAt, moment.ISO_8601, true, TIMEZONE)
    : null;

  return (
    <>
      {stopId && (
        <ApcDataRow>
          {text("apc.stop")}:
          <StopValue>{stop ? `${stop.name} (${stopId})` : stopId}</StopValue>
        </ApcDataRow>
      )}
      {timestamp?.isValid() && (
        <ApcDataRow>
          {text("general.time")}:
          <ApcPropertyValue>{timestamp.format("HH:mm:ss")}</ApcPropertyValue>
        </ApcDataRow>
      )}
    </>
  );
});

const ApcTooltip = observer(
  ({
    journey = null,
    event = null,
    permanent = false,
    sticky = true,
    direction = "left",
    offset = [-25, 0],
  }) => {
    if (!event) {
      return null;
    }

    let vehicledLoadRatio = text(`apc.${event.vehicleLoadRatioText}`);
    if (event.vehicleLoadRatio === 0 || event.vehicleLoadRatio > 0) {
      vehicledLoadRatio = `${(100 * event.vehicleLoadRatio).toFixed()}%`;
    }
    let vehicleLoadRatioColor =
      event.vehicleLoadRatio > 0 ? "var(--blue)" : "var(--grey)";

    return (
      <Tooltip
        className="tooltip-unpadded"
        sticky={sticky}
        permanent={permanent}
        offset={offset}
        direction={direction}>
        <TooltipWrapper data-testid="hfp-tooltip-content">
          <ApcDataRow>
            <strong>{text(`journey.event.${event.type}`)}</strong>
          </ApcDataRow>
          <ApcEventDetails event={event} journey={journey} />
          {(event.totalPassengersIn || event.totalPassengersIn === 0) && (
            <ApcDataRow>
              {text("apc.totalPassengersIn")}:{" "}
              <ApcPropertyValue>{event.totalPassengersIn}</ApcPropertyValue>
            </ApcDataRow>
          )}
          {(event.totalPassengersOut || event.totalPassengersOut === 0) && (
            <ApcDataRow>
              {text("apc.totalPassengersOut")}:{" "}
              <ApcPropertyValue>{event.totalPassengersOut}</ApcPropertyValue>
            </ApcDataRow>
          )}
          {(event.vehicleLoad || event.vehicleLoad === 0) && (
            <ApcDataRow>
              {text("apc.vehicleLoad")}:{" "}
              <ApcPropertyValue>{event.vehicleLoad}</ApcPropertyValue>
            </ApcDataRow>
          )}
          {Number(event.bikesIn) > 0 && (
            <ApcDataRow>
              {text("apc.bikesIn")}: <ApcPropertyValue>{event.bikesIn}</ApcPropertyValue>
            </ApcDataRow>
          )}
          {Number(event.bikesOut) > 0 && (
            <ApcDataRow>
              {text("apc.bikesOut")}:{" "}
              <ApcPropertyValue>{event.bikesOut}</ApcPropertyValue>
            </ApcDataRow>
          )}
          {Number(event.wheelchairsIn) > 0 && (
            <ApcDataRow>
              {text("apc.wheelchairsIn")}:{" "}
              <ApcPropertyValue>{event.wheelchairsIn}</ApcPropertyValue>
            </ApcDataRow>
          )}
          {Number(event.wheelchairsOut) > 0 && (
            <ApcDataRow>
              {text("apc.wheelchairsOut")}:{" "}
              <ApcPropertyValue>{event.wheelchairsOut}</ApcPropertyValue>
            </ApcDataRow>
          )}
          {Number(event.pramsIn) > 0 && (
            <ApcDataRow>
              {text("apc.pramsIn")}: <ApcPropertyValue>{event.pramsIn}</ApcPropertyValue>
            </ApcDataRow>
          )}
          {Number(event.pramsOut) > 0 && (
            <ApcDataRow>
              {text("apc.pramsOut")}:{" "}
              <ApcPropertyValue>{event.pramsOut}</ApcPropertyValue>
            </ApcDataRow>
          )}
          {Number(event.otherIn) > 0 && (
            <ApcDataRow>
              {text("apc.otherIn")}: <ApcPropertyValue>{event.otherIn}</ApcPropertyValue>
            </ApcDataRow>
          )}
          {Number(event.otherOut) > 0 && (
            <ApcDataRow>
              {text("apc.otherOut")}:{" "}
              <ApcPropertyValue>{event.otherOut}</ApcPropertyValue>
            </ApcDataRow>
          )}
          {vehicledLoadRatio && (
            <ApcDataRow>
              {text("apc.vehicleLoadRatio")}:{" "}
              <ApcPropertyValue color={vehicleLoadRatioColor}>
                {vehicledLoadRatio}
              </ApcPropertyValue>
            </ApcDataRow>
          )}
        </TooltipWrapper>
      </Tooltip>
    );
  }
);

export default ApcTooltip;
