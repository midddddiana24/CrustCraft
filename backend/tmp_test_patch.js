const axios = require('axios');
(async () => {
  try {
    const ordersRes = await axios.get('http://localhost:5000/api/orders');
    const order = ordersRes.data.data[0];
    if (!order) {
      console.log("No orders found");
      return;
    }

    const ridersRes = await axios.get('http://localhost:5000/api/admin/riders');
    const rider = ridersRes.data.data[0];
    if (!rider) {
      console.log("No riders found");
      return;
    }

    console.log(`Assigning Order ${order.orderId} to Rider ${rider.id} (${rider.name})`);

    const patchRes = await axios.patch(`http://localhost:5000/api/admin/orders/${order.orderId}/assign`, {
      riderId: rider.id,
      riderName: rider.name
    });

    console.log("Success:", patchRes.data);
  } catch (err) {
    if (err.response) {
      console.error("Error Status:", err.response.status);
      console.error("Error Data:", err.response.data);
    } else {
      console.error("Unknown Error:", err.message);
    }
  }
})();
