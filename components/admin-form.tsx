"use client"

import React, { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

const categories = ["todos", "mujer", "varon", "infantil", "deportivos", "sobrelentes"]
const brands = ["rayban", "dior", "gucci", "prada", "versace", "tomford", "dioptik"]

interface ProductFormData {
  id?: string
  name: string
  price: number
  discount: number
  category: string
  brand: string
  image: File | null
  imageUrl?: string
}

interface AdminFormProps {
  onAddProduct: (product: any) => void
  productToEdit?: any
}

export default function AdminForm({ onAddProduct, productToEdit }: AdminFormProps) {
  const [formData, setFormData] = useState<ProductFormData>({
    name: "",
    price: 0,
    discount: 0,
    category: "varon",
    brand: "dioptik",
    image: null,
  })

  const [preview, setPreview] = useState<string>("")
  const [loading, setLoading] = useState(false)

  // Cargar producto cuando se edita
  useEffect(() => {
    if (productToEdit) {
      setFormData({
        id: productToEdit.id,
        name: productToEdit.name,
        price: productToEdit.price,
        discount: productToEdit.discount,
        category: productToEdit.category,
        brand: productToEdit.brand,
        image: null,
        imageUrl: productToEdit.image,
      })
      setPreview(productToEdit.image)
    }
  }, [productToEdit])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: name === "price" || name === "discount" ? parseFloat(value) || 0 : value
    }))
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setFormData((prev) => ({ ...prev, image: file }))

      const reader = new FileReader()
      reader.onloadend = () => setPreview(reader.result as string)
      reader.readAsDataURL(file)
    }
  }

  const calculateFinalPrice = (): string => {
    const price = Number(formData.price) || 0
    const discount = Number(formData.discount) || 0
    return (price * (1 - discount / 100)).toFixed(2)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!formData.name || formData.price <= 0) {
      alert("Por favor completa los campos requeridos")
      return
    }

    setLoading(true)

    try {
      const form = new FormData()
      form.append("name", formData.name)
      form.append("price", formData.price.toString())
      form.append("discount", formData.discount.toString())
      form.append("category", formData.category)
      form.append("brand", formData.brand)

      // Imagen (opcional)
      if (formData.image) form.append("image", formData.image)

      let response

      if (formData.id) {
        // UPDATE
        response = await fetch(`/api/products/${formData.id}`, {
          method: "PUT",
          body: form,
        })
      } else {
        // CREATE
        response = await fetch(`/api/products`, {
          method: "POST",
          body: form,
        })
      }

      if (!response.ok) throw new Error("Error al guardar producto")

      const savedProduct = await response.json()
      onAddProduct(savedProduct)

      // Reset solo si es creación
      if (!formData.id) {
        setFormData({
          name: "",
          price: 0,
          discount: 0,
          category: "varon",
          brand: "dioptik",
          image: null,
        })
        setPreview("")
      }

    } catch (error) {
      console.error("Error submitting product:", error)
      alert("Error al guardar el producto")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="block text-sm font-medium mb-2">Nombre del Producto</label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          className="w-full px-3 py-2 border rounded-md"
        />
      </div>

      <div>
        <label className="block text-sm mb-2">Precio Base (Bs.)</label>
        <input
          type="number"
          name="price"
          value={formData.price}
          onChange={handleChange}
          min="0"
          step="0.01"
          className="w-full px-3 py-2 border rounded-md"
        />
      </div>

      <div>
        <label className="block text-sm mb-2">Descuento (%)</label>
        <input
          type="number"
          name="discount"
          value={formData.discount}
          onChange={handleChange}
          min="0"
          max="100"
          className="w-full px-3 py-2 border rounded-md"
        />
      </div>

      {formData.price > 0 && (
        <div className="p-3 border rounded-md">
          <p className="text-sm">Precio Final:</p>
          <p className="text-xl font-bold">Bs.{calculateFinalPrice()}</p>
        </div>
      )}

      <div>
        <label className="block text-sm mb-2">Categoría</label>
        <select
          name="category"
          value={formData.category}
          onChange={handleChange}
          className="w-full px-3 py-2 border rounded-md"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm mb-2">Marca</label>
        <select
          name="brand"
          value={formData.brand}
          onChange={handleChange}
          className="w-full px-3 py-2 border rounded-md"
        >
          {brands.map((brand) => (
            <option key={brand} value={brand}>
              {brand}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm mb-2">Imagen del Producto</label>
        <input type="file" accept="image/*" onChange={handleImageChange} />
        {preview && (
          <div className="mt-3 w-full h-32 rounded-md overflow-hidden border">
            <img src={preview} className="w-full h-full object-cover" />
          </div>
        )}
      </div>

      <Button type="submit" disabled={loading} className="w-full gap-2">
        <Plus className="w-4 h-4" />
        {loading
          ? "Guardando..."
          : formData.id
          ? "Actualizar Producto"
          : "Agregar Producto"}
      </Button>
    </form>
  )
}
