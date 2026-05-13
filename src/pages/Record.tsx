import React, {
  useEffect,
  useMemo,
  useState,
} from "react"

interface Transaction {
  _id?: string
  account: string
  category: string
  label: string
  amount: number
  date: string
  time: string
  type: "Income" | "Expense"
}

export default function RecordsPage() {

  const [transactions, setTransactions] =
    useState<Transaction[]>([])

  const [accounts, setAccounts] =
    useState<any[]>([])

  const [categories, setCategories] =
    useState<any[]>([])

  const [labels, setLabels] =
    useState<any[]>([])

  const [showModal, setShowModal] =
    useState(false)

  const [editId, setEditId] =
    useState<string | null>(null)

  const [search, setSearch] =
    useState("")

  const [filter, setFilter] =
    useState("All")

  const [form, setForm] =
    useState<Transaction>({
      account: "",
      category: "",
      label: "",
      amount: 0,
      date: "",
      time: "",
      type: "Expense",
    })

  /* ================= LOAD ================= */

  useEffect(() => {

    const savedTransactions =
      JSON.parse(
        localStorage.getItem("transactions") || "[]"
      )

    const savedAccounts =
      JSON.parse(
        localStorage.getItem("accounts") || "[]"
      )

    const savedCategories =
      JSON.parse(
        localStorage.getItem("categories") || "[]"
      )

    const savedLabels =
      JSON.parse(
        localStorage.getItem("labels") || "[]"
      )

    console.log("Accounts:", savedAccounts)
    console.log("Categories:", savedCategories)
    console.log("Labels:", savedLabels)

    setTransactions(savedTransactions)

    setAccounts(savedAccounts)

    setCategories(savedCategories)

    setLabels(savedLabels)

  }, [])

  /* ================= OPEN ADD ================= */

  const openAdd = () => {

    const now = new Date()

    const currentDate =
      now.toISOString().split("T")[0]

    const currentTime =
      now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })

    setForm({
      account: "",
      category: "",
      label: "",
      amount: 0,
      date: currentDate,
      time: currentTime,
      type: "Expense",
    })

    setEditId(null)

    setShowModal(true)
  }

  /* ================= OPEN EDIT ================= */

  const openEdit =
    (item: Transaction) => {

      const now = new Date()

      const currentTime =
        now.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        })

      setForm({
        ...item,
        time: currentTime,
      })

      setEditId(
        item._id || null
      )

      setShowModal(true)
    }

  /* ================= SAVE ================= */

  const saveTransaction = () => {

    if (
      !form.account ||
      !form.category ||
      !form.amount ||
      !form.date
    ) {
      alert("Fill all fields")
      return
    }

    let updated =
      [...transactions]

    const data: Transaction = {
      ...form,

      _id:
        editId ||
        Date.now().toString(),
    }

    if (editId) {

      updated =
        updated.map((t) =>
          t._id === editId
            ? data
            : t
        )

    } else {

      updated.unshift(data)
    }

    setTransactions(updated)

    localStorage.setItem(
      "transactions",
      JSON.stringify(updated)
    )

    setShowModal(false)

    setEditId(null)
  }

  /* ================= DELETE ================= */

  const deleteTransaction =
    (id?: string) => {

      const updated =
        transactions.filter(
          (item) =>
            item._id !== id
        )

      setTransactions(updated)

      localStorage.setItem(
        "transactions",
        JSON.stringify(updated)
      )
    }

  /* ================= FILTER ================= */

  const filtered =
    transactions.filter((item) => {

      const text =
        `
        ${item.account}
        ${item.category}
        ${item.label}
      `
          .toLowerCase()

      const matchSearch =
        text.includes(
          search.toLowerCase()
        )

      if (filter === "All")
        return matchSearch

      return (
        item.type === filter &&
        matchSearch
      )
    })

  /* ================= ANALYTICS ================= */

  const analytics =
    useMemo(() => {

      const income =
        transactions
          .filter(
            (x) =>
              x.type ===
              "Income"
          )
          .reduce(
            (a, b) =>
              a + b.amount,
            0
          )

      const expense =
        transactions
          .filter(
            (x) =>
              x.type ===
              "Expense"
          )
          .reduce(
            (a, b) =>
              a + b.amount,
            0
          )

      return {
        income,
        expense,
        total:
          income - expense,
      }

    }, [transactions])

  return (

    <div className="min-h-screen bg-gray-100 p-5">

      {/* HEADER */}

      <div className="bg-white rounded-2xl p-5 border mb-5 flex justify-between items-center">

        <div>

          <h1 className="text-2xl font-bold">
            Records
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Manage Transactions
          </p>

        </div>

        <button
          onClick={openAdd}
          className="bg-black text-white px-4 py-2 rounded-xl text-sm"
        >
          + Add
        </button>

      </div>

      {/* CARDS */}

      <div className="grid md:grid-cols-3 gap-4 mb-5">

        <div className="bg-white p-4 rounded-2xl border">
          <p className="text-xs text-gray-400">
            Total
          </p>

          <h1 className="text-2xl font-bold mt-1">
            ₹{analytics.total}
          </h1>
        </div>

        <div className="bg-white p-4 rounded-2xl border">
          <p className="text-xs text-gray-400">
            Income
          </p>

          <h1 className="text-2xl font-bold text-green-600 mt-1">
            ₹{analytics.income}
          </h1>
        </div>

        <div className="bg-white p-4 rounded-2xl border">
          <p className="text-xs text-gray-400">
            Expense
          </p>

          <h1 className="text-2xl font-bold text-red-500 mt-1">
            ₹{analytics.expense}
          </h1>
        </div>

      </div>

      {/* SEARCH */}

      <div className="bg-white rounded-2xl p-4 border mb-5 flex flex-col md:flex-row gap-3 justify-between">

        <input
          type="text"
          placeholder="Search"
          value={search}
          onChange={(e) =>
            setSearch(
              e.target.value
            )
          }
          className="border rounded-xl px-4 py-2 text-sm w-full md:w-[250px]"
        />

        <div className="flex gap-2">

          {[
            "All",
            "Income",
            "Expense",
          ].map((item) => (

            <button
              key={item}
              onClick={() =>
                setFilter(item)
              }
              className={`px-4 py-2 rounded-xl text-sm ${
                filter === item
                  ? "bg-black text-white"
                  : "bg-gray-200"
              }`}
            >
              {item}
            </button>

          ))}

        </div>

      </div>

      {/* RECORDS */}

      <div className="space-y-4">

        {filtered.length === 0 ? (

          <div className="bg-white border rounded-2xl p-10 text-center text-gray-400">
            No Records
          </div>

        ) : (

          filtered.map((item) => (

            <div
              key={item._id}
              className="bg-white border rounded-2xl p-5"
            >

              <div className="flex justify-between items-start">

                <div>

                  <h1 className="text-2xl font-bold text-gray-900">
                    {item.account}
                  </h1>

                  <p className="text-xs text-gray-400 mt-1">
                    {item.date} • {item.time}
                  </p>

                  <div className="flex gap-2 mt-4 flex-wrap">

                    <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs">
                      {item.category}
                    </span>

                    <span className="bg-pink-100 text-pink-700 px-3 py-1 rounded-full text-xs">
                      {item.label}
                    </span>

                  </div>

                </div>

                <div className="text-right">

                  <h1
                    className={`text-3xl font-bold ${
                      item.type === "Income"
                        ? "text-green-600"
                        : "text-red-500"
                    }`}
                  >
                    {item.type === "Income"
                      ? "+"
                      : "-"}
                    ₹{item.amount}
                  </h1>

                  <p className="text-xs text-gray-400 mt-1">
                    {item.type}
                  </p>

                </div>

              </div>

              <div className="flex gap-3 mt-5">

                <button
                  onClick={() =>
                    openEdit(item)
                  }
                  className="bg-yellow-100 text-yellow-700 px-4 py-2 rounded-xl text-sm"
                >
                  Edit
                </button>

                <button
                  onClick={() =>
                    deleteTransaction(
                      item._id
                    )
                  }
                  className="bg-red-100 text-red-600 px-4 py-2 rounded-xl text-sm"
                >
                  Delete
                </button>

              </div>

            </div>

          ))
        )}

      </div>

      {/* MODAL */}

      {showModal && (

        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">

          <div className="bg-white rounded-2xl p-6 w-full max-w-md">

            <h2 className="text-xl font-bold mb-5">

              {editId
                ? "Edit Record"
                : "Add Record"}

            </h2>

            <div className="space-y-3">

              {/* ACCOUNT */}

              <select
                value={form.account}
                onChange={(e) =>
                  setForm({
                    ...form,
                    account:
                      e.target.value,
                  })
                }
                className="w-full border rounded-xl px-4 py-3 text-sm"
              >

                <option value="">
                  Select Account
                </option>

                {accounts.map((acc: any, index) => (

                  <option
                    key={acc._id || index}
                    value={
                      acc.accountName ||
                      acc.name
                    }
                  >
                    {
                      acc.accountName ||
                      acc.name
                    }
                  </option>

                ))}

              </select>

              {/* CATEGORY */}

              <select
                value={form.category}
                onChange={(e) =>
                  setForm({
                    ...form,
                    category:
                      e.target.value,
                  })
                }
                className="w-full border rounded-xl px-4 py-3 text-sm"
              >

                <option value="">
                  Select Category
                </option>

                {categories.map((cat: any, index) => (

                  <option
                    key={cat._id || index}
                    value={
                      cat.categoryName ||
                      cat.name
                    }
                  >
                    {
                      cat.categoryName ||
                      cat.name
                    }
                  </option>

                ))}

              </select>

              {/* LABEL */}

              <select
                value={form.label}
                onChange={(e) =>
                  setForm({
                    ...form,
                    label:
                      e.target.value,
                  })
                }
                className="w-full border rounded-xl px-4 py-3 text-sm"
              >

                <option value="">
                  Select Label
                </option>

                {labels.map((lbl: any, index) => (

                  <option
                    key={lbl._id || index}
                    value={
                      lbl.labelName ||
                      lbl.name
                    }
                  >
                    {
                      lbl.labelName ||
                      lbl.name
                    }
                  </option>

                ))}

              </select>

              {/* AMOUNT */}

              <input
                type="number"
                placeholder="Amount"
                value={form.amount}
                onChange={(e) =>
                  setForm({
                    ...form,
                    amount:
                      Number(
                        e.target.value
                      ),
                  })
                }
                className="w-full border rounded-xl px-4 py-3 text-sm"
              />

              {/* DATE */}

              <input
                type="date"
                value={form.date}
                onChange={(e) =>
                  setForm({
                    ...form,
                    date:
                      e.target.value,
                  })
                }
                className="w-full border rounded-xl px-4 py-3 text-sm"
              />

              {/* TIME */}

              <input
                type="text"
                value={form.time}
                readOnly
                className="w-full border rounded-xl px-4 py-3 text-sm bg-gray-100"
              />

              {/* TYPE */}

              <select
                value={form.type}
                onChange={(e) =>
                  setForm({
                    ...form,
                    type:
                      e.target.value as
                        | "Income"
                        | "Expense",
                  })
                }
                className="w-full border rounded-xl px-4 py-3 text-sm"
              >

                <option>
                  Income
                </option>

                <option>
                  Expense
                </option>

              </select>

            </div>

            <div className="flex gap-3 mt-5">

              <button
                onClick={() =>
                  setShowModal(false)
                }
                className="w-full border py-3 rounded-xl text-sm"
              >
                Cancel
              </button>

              <button
                onClick={
                  saveTransaction
                }
                className="w-full bg-black text-white py-3 rounded-xl text-sm"
              >
                Save
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  )
}