import { useState, useEffect } from "react";
import { movieApi } from "../constants/axios";

const useFetch = (endpoint) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await movieApi.get(endpoint);

        setData(response.data);
        console.log("data:", response.data);
      } catch (err) {
        setError(err.message || "An error occurred while fetching");
      } finally {
        setLoading(false);
      }
    };

    if (endpoint) {
      fetchData();
    }
  }, [endpoint]);

  return { data, loading, error };
};

export default useFetch;
