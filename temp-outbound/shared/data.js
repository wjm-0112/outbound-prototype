(function () {
  'use strict';

  /**
   * 演示数据说明：
   * 以下名称、编号、批次、日期与人员均为脱敏虚拟数据，仅用于原型演示，
   * 不对应任何真实企业、产品、人员或业务单据。
   */

  var PRODUCTS = [
    {
      key: 'P1',
      productId: 'PB2026****0029',
      name: '舒衡®固体饮料',
      spec: '3克×60',
      code: '0201****01',
      batch: '2026****A',
      prodDate: '2026-08-15',
      expDate: '2028-08-14'
    },
    {
      key: 'P2',
      productId: 'PB2026****0028',
      name: '复合小分子蛋白凝胶',
      spec: '30克×6',
      code: '0201****20',
      batch: '2026****B',
      prodDate: '2026-10-28',
      expDate: '2028-10-27'
    },
    {
      key: 'P3',
      productId: 'PB2026****0027',
      name: '清养®营养粉',
      spec: '12克/袋×12',
      code: 'HYS****009',
      batch: '2026****C',
      prodDate: '2026-09-29',
      expDate: '2028-09-28'
    },
    {
      key: 'P4',
      productId: 'PB2026****0021',
      name: '益畅®复合饮品',
      spec: '10毫升×30',
      code: 'TEST****01',
      batch: '2025****D',
      prodDate: '2025-11-06',
      expDate: '2027-11-05'
    }
  ];

  var PRODUCT_BY_KEY = {};
  PRODUCTS.forEach(function (p) { PRODUCT_BY_KEY[p.key] = p; });

  var LOCATIONS = {
    F1: { name: '华南**仓储中心', type: '工厂' },
    D1: { name: '粤东**商贸有限公司', type: '经销商' },
    D2: { name: '深圳**健康科技有限公司', type: '经销商' },
    B1: { name: '广州**健康管理有限公司', type: '商家' },
    B2: { name: '佛山**医药有限公司', type: '商家' },
    O1: { name: '佛山**大药房（祖庙店）', type: '线下场所' },
    O2: { name: '东莞**社区卫生服务站', type: '线下场所' },
    O3: { name: '惠州**连锁药房', type: '线下场所' }
  };

  var OUTBOUND_TYPES = {
    T1: '工厂出库给经销商',
    T2: '工厂出库给商家',
    T3: '工厂出库给线下',
    T4: '经销商出库给商家',
    T5: '经销商出库给线下'
  };

  var TYPE_OPTIONS = [
    { value: 'T1', label: OUTBOUND_TYPES.T1 },
    { value: 'T2', label: OUTBOUND_TYPES.T2 },
    { value: 'T3', label: OUTBOUND_TYPES.T3 },
    { value: 'T4', label: OUTBOUND_TYPES.T4 },
    { value: 'T5', label: OUTBOUND_TYPES.T5 }
  ];

  var LOCATION_TYPE_OPTIONS = ['工厂', '经销商', '商家', '线下场所'];

  var RAW_ORDERS = [
    {
      recordNo: 'PD2026****0101', type: 'T4', from: 'D1', to: 'B1',
      addTime: '2026-12-31 09:42:18', creator: '罗**',
      items: [{ product: 'P2', qty: 30 }, { product: 'P3', qty: 12 }, { product: 'P1', qty: 0 }]
    },
    {
      recordNo: 'PD2026****0102', type: 'T5', from: 'D2', to: 'O1',
      addTime: '2026-12-30 16:09:12', creator: '罗**',
      items: [{ product: 'P2', qty: 24 }, { product: 'P3', qty: 4 }]
    },
    {
      recordNo: 'PD2026****0103', type: 'T5', from: 'D2', to: 'O2',
      addTime: '2026-12-30 14:31:40', creator: '陈**',
      items: [{ product: 'P2', qty: 20 }, { product: 'P4', qty: 0 }]
    },
    {
      recordNo: 'PD2026****0104', type: 'T2', from: 'F1', to: 'B2',
      addTime: '2026-12-30 11:05:27', creator: '陈**',
      items: [{ product: 'P3', qty: 6 }, { product: 'P1', qty: 0 }]
    },
    {
      recordNo: 'PD2026****0105', type: 'T4', from: 'D1', to: 'B1',
      addTime: '2026-12-30 10:22:09', creator: '罗**',
      items: [{ product: 'P2', qty: 18 }, { product: 'P4', qty: 0 }]
    },
    {
      recordNo: 'PD2026****0106', type: 'T1', from: 'F1', to: 'D2',
      addTime: '2026-12-29 17:48:33', creator: '林**',
      items: [{ product: 'P1', qty: 6 }, { product: 'P2', qty: 8 }]
    },
    {
      recordNo: 'PD2026****0107', type: 'T5', from: 'D2', to: 'O3',
      addTime: '2026-12-29 15:12:05', creator: '罗**',
      items: [{ product: 'P2', qty: 12 }, { product: 'P3', qty: 8 }]
    },
    {
      recordNo: 'PD2026****0108', type: 'T3', from: 'F1', to: 'O1',
      addTime: '2026-12-29 10:37:44', creator: '林**',
      items: [{ product: 'P1', qty: 10 }, { product: 'P3', qty: 6 }]
    },
    {
      recordNo: 'PD2026****0109', type: 'T4', from: 'D1', to: 'B2',
      addTime: '2026-12-28 16:50:19', creator: '陈**',
      items: [{ product: 'P2', qty: 10 }, { product: 'P4', qty: 0 }]
    },
    {
      recordNo: 'PD2026****0110', type: 'T1', from: 'F1', to: 'D1',
      addTime: '2026-12-28 09:15:02', creator: '林**',
      items: [{ product: 'P1', qty: 10 }, { product: 'P3', qty: 10 }]
    },
    {
      recordNo: 'PD2026****0111', type: 'T3', from: 'F1', to: 'O2',
      addTime: '2026-12-27 14:26:38', creator: '林**',
      items: [{ product: 'P1', qty: 10 }, { product: 'P4', qty: 0 }]
    },
    {
      recordNo: 'PD2026****0112', type: 'T2', from: 'F1', to: 'B1',
      addTime: '2026-12-26 11:40:55', creator: '林**',
      items: [{ product: 'P2', qty: 6 }, { product: 'P4', qty: 0 }]
    }
  ];

  var ORDERS = RAW_ORDERS.map(function (raw) {
    var from = LOCATIONS[raw.from];
    var to = LOCATIONS[raw.to];
    var items = raw.items.map(function (item) {
      var p = PRODUCT_BY_KEY[item.product];
      return {
        productKey: p.key,
        productId: p.productId,
        productName: p.name,
        spec: p.spec,
        code: p.code,
        batch: p.batch,
        prodDate: p.prodDate,
        expDate: p.expDate,
        qty: item.qty
      };
    });
    return {
      recordNo: raw.recordNo,
      type: raw.type,
      typeName: OUTBOUND_TYPES[raw.type],
      fromName: from.name,
      fromType: from.type,
      fromKey: raw.from,
      toName: to.name,
      toType: to.type,
      toKey: raw.to,
      addTime: raw.addTime,
      creator: raw.creator,
      items: items
    };
  });

  var DEFAULT_DETAIL_ID = 'PD2026****0102';

  function clean(value) {
    return String(value == null ? '' : value).trim();
  }

  function datePart(value) {
    return String(value || '').slice(0, 10);
  }

  /**
   * 查询暂存出库单。
   * 支持字段：recordNo / batch / fromLocation / type / startDate / endDate / productName。
   * - recordNo、fromLocation、type、startDate、endDate 作用于出库单主记录；
   * - batch、productName 作用于产品明细，命中的明细放入 matchedItems，用于产品数据表汇总。
   */
  function queryOrders(criteria) {
    var c = criteria || {};
    var recordNo = clean(c.recordNo).toLowerCase();
    var batch = clean(c.batch).toLowerCase();
    var fromLocation = clean(c.fromLocation).toLowerCase();
    var type = clean(c.type);
    var productName = clean(c.productName);
    var startDate = clean(c.startDate);
    var endDate = clean(c.endDate);
    var hasItemFilter = Boolean(batch || productName);

    return ORDERS.filter(function (order) {
      if (recordNo && order.recordNo.toLowerCase().indexOf(recordNo) === -1) return false;
      if (fromLocation && order.fromName.toLowerCase().indexOf(fromLocation) === -1) return false;
      if (type && order.type !== type) return false;

      var day = datePart(order.addTime);
      if (startDate && day < startDate) return false;
      if (endDate && day > endDate) return false;

      if (hasItemFilter) {
        var hit = order.items.some(function (item) {
          if (batch && item.batch.toLowerCase().indexOf(batch) === -1) return false;
          if (productName && item.productName !== productName) return false;
          return true;
        });
        if (!hit) return false;
      }
      return true;
    }).map(function (order) {
      var matchedItems = order.items.filter(function (item) {
        if (batch && item.batch.toLowerCase().indexOf(batch) === -1) return false;
        if (productName && item.productName !== productName) return false;
        return true;
      });
      return Object.assign({}, order, { matchedItems: matchedItems });
    });
  }

  /**
   * 按产品汇总暂存出库数量。
   * 数量为当前结果集内匹配明细的数量合计，不受分页影响；数量为 0 的产品仍保留一行。
   */
  function summarizeProducts(orders) {
    var map = {};
    orders.forEach(function (order) {
      order.matchedItems.forEach(function (item) {
        if (!map[item.productKey]) {
          map[item.productKey] = {
            productKey: item.productKey,
            productId: item.productId,
            productName: item.productName,
            spec: item.spec,
            code: item.code,
            qty: 0,
            orderSet: {}
          };
        }
        map[item.productKey].qty += item.qty;
        map[item.productKey].orderSet[order.recordNo] = true;
      });
    });

    return PRODUCTS.filter(function (p) { return Boolean(map[p.key]); }).map(function (p) {
      var row = map[p.key];
      return {
        productKey: row.productKey,
        productId: row.productId,
        productName: row.productName,
        spec: row.spec,
        code: row.code,
        qty: row.qty,
        orderCount: Object.keys(row.orderSet).length
      };
    });
  }

  function findOrder(recordNo) {
    for (var i = 0; i < ORDERS.length; i += 1) {
      if (ORDERS[i].recordNo === recordNo) return ORDERS[i];
    }
    return null;
  }

  function pad(value, length) {
    var text = String(value);
    while (text.length < length) text = '0' + text;
    return text;
  }

  /**
   * 盒码明细（脱敏演示数据）。
   * 已录入盒码数 = 该单据各产品暂存出库数量之和；每个盒码由商品编码 + 两位顺序号组成。
   */
  function boxCodesFor(order) {
    var list = [];
    if (!order || !order.items) return list;
    order.items.forEach(function (item) {
      for (var i = 1; i <= item.qty; i += 1) {
        list.push({
          seq: list.length + 1,
          boxCode: item.code + '-' + pad(i, 2),
          productName: item.productName,
          batch: item.batch,
          spec: item.spec,
          code: item.code
        });
      }
    });
    return list;
  }

  function countBoxes(order) {
    var total = 0;
    if (order && order.items) {
      order.items.forEach(function (item) { total += item.qty; });
    }
    return total;
  }

  function sortByAddTimeDesc(orders) {
    return orders.slice().sort(function (a, b) {
      if (a.addTime === b.addTime) return a.recordNo < b.recordNo ? 1 : -1;
      return a.addTime < b.addTime ? 1 : -1;
    });
  }

  window.PROTO = {
    PRODUCTS: PRODUCTS,
    LOCATIONS: LOCATIONS,
    OUTBOUND_TYPES: OUTBOUND_TYPES,
    TYPE_OPTIONS: TYPE_OPTIONS,
    LOCATION_TYPE_OPTIONS: LOCATION_TYPE_OPTIONS,
    ORDERS: sortByAddTimeDesc(ORDERS),
    DEFAULT_DETAIL_ID: DEFAULT_DETAIL_ID,
    datePart: datePart,
    queryOrders: queryOrders,
    summarizeProducts: summarizeProducts,
    findOrder: findOrder,
    boxCodesFor: boxCodesFor,
    countBoxes: countBoxes,
    sortByAddTimeDesc: sortByAddTimeDesc
  };
})();
