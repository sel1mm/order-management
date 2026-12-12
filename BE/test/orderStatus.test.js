import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  ORDER_STATUSES,
  ORDER_STATUS_PRESENTATION as BE_ORDER_STATUS_PRESENTATION,
  isOrderStatus,
} from "../src/constants/orderStatus.js";
import {
  ORDER_STATUSES as FE_ORDER_STATUSES,
  ORDER_STATUS_PRESENTATION,
} from "../../FE/src/constants/orderStatus.js";

test("BE and FE share the approved order status values", () => {
  assert.deepEqual(ORDER_STATUSES, [
    "PENDING",
    "CONFIRMED",
    "CANCELLED",
    "REJECTED",
  ]);
  assert.deepEqual(Object.values(FE_ORDER_STATUSES), ORDER_STATUSES);
  assert.deepEqual(Object.keys(ORDER_STATUS_PRESENTATION), ORDER_STATUSES);
});

test("order status validation accepts only defined enum values", () => {
  for (const status of ORDER_STATUSES) {
    assert.equal(isOrderStatus(status), true);
  }

  assert.equal(isOrderStatus("COMPLETED"), false);
  assert.equal(isOrderStatus("pending"), false);
  assert.equal(isOrderStatus(undefined), false);
});

test("status presentation uses the approved labels and palette", () => {
  const expectedPresentation = {
    PENDING: {
      label: "Chờ xác nhận",
      text: "#854d0e",
      background: "#fef3c7",
    },
    CONFIRMED: {
      label: "Đã xác nhận",
      text: "#166534",
      background: "#dcfce7",
    },
    CANCELLED: {
      label: "Khách đã hủy",
      text: "#595959",
      background: "#eeeeee",
    },
    REJECTED: {
      label: "Đã từ chối",
      text: "#b00020",
      background: "#fff1f2",
    },
  };

  assert.deepEqual(BE_ORDER_STATUS_PRESENTATION, expectedPresentation);
  assert.deepEqual(ORDER_STATUS_PRESENTATION, expectedPresentation);
});

test("StatusBadge CSS matches the approved status palette", async () => {
  const stylesheet = await readFile(
    new URL("../../FE/src/components/common/StatusBadge.css", import.meta.url),
    "utf8",
  );

  for (const [status, presentation] of Object.entries(ORDER_STATUS_PRESENTATION)) {
    const className = `.status-badge--${status.toLowerCase()}`;
    const rule = stylesheet.match(
      new RegExp(`${className}\\s*\\{([^}]*)\\}`),
    );

    assert.ok(rule, `Missing CSS rule for ${status}`);
    assert.match(rule[1], new RegExp(`color:\\s*${presentation.text}`));
    assert.match(
      rule[1],
      new RegExp(`background:\\s*${presentation.background}`),
    );
  }
});
