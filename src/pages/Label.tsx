import React, {
  useEffect,
  useState,
} from "react";

import axios from "axios";

const API =
  "http://localhost:4000/api/labels";

interface LabelType {
  _id?: string;

  userId: string;

  name: string;

  color: string;
}

export default function LabelPage() {

  /* ================= STATES ================= */

  const [labels, setLabels] =
    useState<LabelType[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [showModal, setShowModal] =
    useState(false);

  const [formData, setFormData] =
    useState<LabelType>({
      userId:
        "69f06a51cd7d1d1460809f0a",

      name: "",

      color: "#6366f1",
    });

  /* ================= FETCH LABELS ================= */

  const fetchLabels =
    async () => {

      try {

        setLoading(true);

        const res =
          await axios.get(
            `${API}/labelgetAll`
          );

        console.log(
          "LABEL RESPONSE:",
          res.data
        );

        // backend returns array
        if (
          Array.isArray(res.data)
        ) {

          setLabels(res.data);

        } else {

          setLabels([]);
        }

      } catch (error) {

        console.log(
          "FETCH ERROR:",
          error
        );

      } finally {

        setLoading(false);
      }
    };

  useEffect(() => {

    fetchLabels();

  }, []);

  /* ================= HANDLE CHANGE ================= */

  const handleChange =
    (
      e: React.ChangeEvent<HTMLInputElement>
    ) => {

      setFormData({
        ...formData,

        [e.target.name]:
          e.target.value,
      });
    };

  /* ================= CREATE LABEL ================= */

  const handleSubmit =
    async (
      e: React.FormEvent
    ) => {

      e.preventDefault();

      try {

        setLoading(true);

        await axios.post(
          `${API}/labelcreate`,
          formData
        );

        alert(
          "Label Created Successfully"
        );

        setFormData({
          userId:
            "69f06a51cd7d1d1460809f0a",

          name: "",

          color: "#6366f1",
        });

        setShowModal(false);

        fetchLabels();

      } catch (error: any) {

        console.log(error);

        alert(
          error?.response?.data
            ?.message ||
            "Failed to create label"
        );

      } finally {

        setLoading(false);
      }
    };

  /* ================= DELETE LABEL ================= */

  const handleDelete =
    async (
      id?: string
    ) => {

      if (!id) return;

      try {

        await axios.delete(
          `${API}/labeldelete/${id}`
        );

        alert(
          "Label Deleted"
        );

        fetchLabels();

      } catch (error) {

        console.log(
          "DELETE ERROR:",
          error
        );
      }
    };

  /* ================= UI ================= */

  return (

    <div className="min-h-screen bg-[#f5f7fb] p-6">

      {/* HEADER */}

      <div className="flex justify-between items-center mb-6">

        <div>

          <h1 className="text-3xl font-bold">
            Labels
          </h1>

          <p className="text-gray-500 mt-1">
            Manage your labels
          </p>

        </div>

        <button
          onClick={() =>
            setShowModal(true)
          }
          className="bg-black text-white px-5 py-3 rounded-2xl"
        >
          + Add Label
        </button>

      </div>

      {/* TABLE */}

      <div className="bg-white rounded-3xl shadow-sm border overflow-hidden">

        {loading ? (

          <div className="p-10 text-center">
            Loading...
          </div>

        ) : labels.length === 0 ? (

          <div className="p-10 text-center text-gray-500">
            No Labels Found
          </div>

        ) : (

          <table className="w-full">

            <thead className="bg-gray-100">

              <tr>

                <th className="text-left p-4">
                  Name
                </th>

                <th className="text-left p-4">
                  Color
                </th>

                <th className="text-center p-4">
                  Action
                </th>

              </tr>

            </thead>

            <tbody>

              {labels.map((label) => (

                <tr
                  key={label._id}
                  className="border-t hover:bg-gray-50"
                >

                  <td className="p-4 font-semibold">
                    {label.name}
                  </td>

                  <td className="p-4">

                    <div
                      className="w-8 h-8 rounded-full border"
                      style={{
                        backgroundColor:
                          label.color,
                      }}
                    />

                  </td>

                  <td className="p-4 text-center">

                    <button
                      onClick={() =>
                        handleDelete(
                          label._id
                        )
                      }
                      className="bg-red-500 text-white px-4 py-2 rounded-xl"
                    >
                      Delete
                    </button>

                  </td>

                </tr>
              ))}

            </tbody>

          </table>
        )}

      </div>

      {/* MODAL */}

      {showModal && (

        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">

          <form
            onSubmit={
              handleSubmit
            }
            className="bg-white w-full max-w-md rounded-3xl p-6"
          >

            <h2 className="text-2xl font-bold mb-6">
              Add Label
            </h2>

            {/* NAME */}

            <input
              type="text"
              name="name"
              placeholder="Label Name"
              value={formData.name}
              onChange={
                handleChange
              }
              className="w-full border px-4 py-3 rounded-2xl mb-4"
              required
            />

            {/* COLOR */}

            <input
              type="color"
              name="color"
              value={formData.color}
              onChange={
                handleChange
              }
              className="w-full h-12 mb-5"
            />

            {/* BUTTONS */}

            <div className="flex gap-3">

              <button
                type="button"
                onClick={() =>
                  setShowModal(false)
                }
                className="w-full border py-3 rounded-2xl"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-black text-white py-3 rounded-2xl"
              >
                {loading
                  ? "Saving..."
                  : "Save"}
              </button>

            </div>

          </form>

        </div>
      )}

    </div>
  );
}