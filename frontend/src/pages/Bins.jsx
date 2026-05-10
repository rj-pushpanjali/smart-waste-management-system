import { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import BinList from "../components/bins/BinList";
import AddBinForm from "../components/bins/AddBinForm";
import { getUser } from "../utils/auth";
import API from "../services/api";
import useSocket from "../hooks/useSocket";

const Bins = () => {
  const user = getUser();
  const [bins, setBins] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchBins = async () => {
    try {
      // Role check here — admin gets all, worker gets only assigned
      const res =
        user?.role === "admin"
          ? await API.get("/bins/all")
          : await API.get("/bins/my-bins");
      setBins(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  // Fetch unread alert count so sidebar badge stays accurate on bins page
  const fetchUnreadCount = async () => {
    try {
      const res = await API.get("/alerts/unread-count");
      setUnreadCount(res.data.count);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchBins();
    fetchUnreadCount();
  }, []);

  // Keep sidebar badge in sync when alerts fire while user is on bins page
  useSocket({
    onNewAlert: () => {
      setUnreadCount((prev) => prev + 1);
    },
    onAlertResolved: () => {
      fetchUnreadCount();
    },
  });

  return (
    <MainLayout unreadCount={unreadCount}>
      <div className="bins-page">
        {/* Table LEFT (2fr) — user prop passed correctly */}
        <BinList
          user={user}
          bins={bins}
          onStatusUpdate={fetchBins}
          onAssigned={fetchBins}
        />

        {/* Add form RIGHT (1fr) — admin only */}
        {user?.role === "admin" && (
          <AddBinForm onBinAdded={fetchBins} />
        )}
      </div>
    </MainLayout>
  );
};

export default Bins;